import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate } from "node:timers/promises";
import { RegistryService } from "../dist/services/registry-service.js";

test("a partial refresh keeps cached components available", async (t) => {
  const service = new RegistryService();
  const marquee = { name: "marquee", type: "registry:ui" };
  const demo = { name: "marquee-demo", type: "registry:example", description: "Demo" };
  let items = [marquee, demo];
  let now = 0;
  t.mock.method(Date, "now", () => now);
  t.mock.method(console, "error", () => {});
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ items }));

  await service.listRegistryItems();
  items = [{ ...marquee, dependencies: null }, demo];
  now += 10 * 60_000;
  await service.listRegistryItems();
  await setImmediate(); // Let the background refresh finish.

  assert.equal(fetch.mock.callCount(), 2);
  const { items: components } = await service.listRegistryItems();
  assert.deepEqual(components.map((item) => item.name), ["marquee"]);
});
