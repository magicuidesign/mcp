import assert from "node:assert/strict";
import test from "node:test";
import { RegistryService } from "../dist/services/registry-service.js";

test("includes registry CSS and variables only when source is requested", async (t) => {
  const service = new RegistryService();
  const item = { name: "marquee", type: "registry:ui" };
  const css = { "@keyframes marquee": { from: { transform: "translateX(0)" } } };
  const cssVars = { theme: { "animate-marquee": "marquee 10s linear infinite" } };
  const files = [{ content: "export function Marquee() {}" }];
  const fetch = t.mock.method(globalThis, "fetch", async (url) =>
    url.endsWith("/registry.json")
      ? Response.json({ items: [{ ...item, css, cssVars }] })
      : Response.json({ ...item, files, css, cssVars }),
  );

  const summary = await service.getRegistryItem(item.name);
  assert.equal(summary.css, undefined);
  assert.equal(summary.cssVars, undefined);

  const detail = await service.getRegistryItem(item.name, { includeSource: true });
  assert.match(detail.source, /export function Marquee/);
  assert.deepEqual(detail.css, css);
  assert.deepEqual(detail.cssVars, cssVars);
  assert.equal(fetch.mock.callCount(), 2);
});
