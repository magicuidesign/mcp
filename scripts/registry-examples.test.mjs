import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate } from "node:timers/promises";
import { RegistryService } from "../dist/services/registry-service.js";

const component = { name: "marquee", type: "registry:ui" };
const examples = ["vertical", "horizontal", "logos"].map((name) => ({
  name,
  type: "registry:example",
  description: name,
  registryDependencies: ["@magicui/marquee"],
}));

test("fetches two examples by default and reports the full count", async (t) => {
  const service = new RegistryService();
  const fetch = t.mock.method(globalThis, "fetch", async (url) => {
    if (url.endsWith("/registry.json")) {
      return Response.json({ items: [component, ...examples] });
    }
    const example = examples.find(({ name }) => url.endsWith(`/${name}.json`));
    return Response.json({ ...example, files: [{ content: "demo" }] });
  });

  const limited = await service.getRegistryItem("marquee", { includeExamples: true });
  assert.equal(fetch.mock.callCount(), 3); // The catalog and two examples.
  assert.equal(limited.totalExamples, 3);
  assert.deepEqual(limited.examples.map((item) => item.name), ["vertical", "horizontal"]);

  const all = await service.getRegistryItem("marquee", {
    includeExamples: true,
    exampleLimit: limited.totalExamples,
  });
  assert.equal(all.examples.length, 3);
});

test("fetches source and examples in parallel", async (t) => {
  const [demo] = examples;
  const events = [];
  t.mock.method(console, "error", () => {});
  t.mock.method(globalThis, "fetch", async (url) => {
    if (url.endsWith("/registry.json")) return Response.json({ items: [component, demo] });
    events.push("start");
    await setImmediate();
    events.push("end");
    if (url.endsWith("/marquee.json")) throw new Error("Source unavailable");
    return Response.json({ ...demo, files: [{ content: "demo" }] });
  });

  const options = { includeSource: true, includeExamples: true };
  const item = await new RegistryService().getRegistryItem("marquee", options);
  assert.deepEqual(events, ["start", "start", "end", "end"]);
  assert.equal(item.examples[0].name, demo.name);
  assert.match(item.warnings[0], /Source unavailable/);
});
