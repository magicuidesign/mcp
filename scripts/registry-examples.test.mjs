import assert from "node:assert/strict";
import test from "node:test";
import { RegistryService } from "../dist/services/registry-service.js";

test("fetches two examples by default and reports the full count", async (t) => {
  const service = new RegistryService();
  const component = { name: "marquee", type: "registry:ui" };
  const examples = ["vertical", "horizontal", "logos"].map((name) => ({
    name,
    type: "registry:example",
    description: name,
    registryDependencies: ["@magicui/marquee"],
  }));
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
