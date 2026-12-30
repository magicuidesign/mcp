import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate } from "node:timers/promises";
import { RegistryService } from "../dist/services/registry-service.js";

const marquee = { name: "marquee", type: "registry:ui" };
const blurFade = { name: "blur-fade", type: "registry:ui" };
const demo = {
  name: "marquee-demo",
  type: "registry:example",
  description: "Marquee demo",
  registryDependencies: ["@magicui/marquee"],
};
const invalidMarquee = { ...marquee, dependencies: null };

function mockRegistry(t, items) {
  const registry = { items, now: 0 };
  t.mock.method(Date, "now", () => registry.now);
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ items: registry.items }),
  );
  return { registry, fetch, service: new RegistryService() };
}

test("a partial refresh keeps cached components and retries after one minute", async (t) => {
  const { registry, fetch, service } = mockRegistry(t, [marquee, demo]);
  const log = t.mock.method(console, "error", () => {});
  const original = await service.listRegistryItems();

  registry.items = [invalidMarquee, demo];
  registry.now += 10 * 60_000;
  await service.listRegistryItems();
  await setImmediate(); // Let the background refresh finish.

  assert.deepEqual(await service.listRegistryItems(), original);
  const item = await service.getRegistryItem("marquee", { includeRelated: true });
  assert.equal(item.relatedItems[0].name, demo.name);
  assert.equal(log.mock.callCount(), 1);

  // A smaller, fully valid catalog can legitimately remove an item.
  registry.items = [blurFade];
  registry.now += 59_999;
  await service.listRegistryItems();
  assert.equal(fetch.mock.callCount(), 2);
  registry.now += 1;
  await service.listRegistryItems();
  await setImmediate();
  assert.equal(fetch.mock.callCount(), 3);
  const updated = await service.listRegistryItems();
  assert.deepEqual(updated.items.map((item) => item.name), [blurFade.name]);
});

test("a partial refresh can add items when all cached names are present", async (t) => {
  const { registry, service } = mockRegistry(t, [blurFade]);
  await service.listRegistryItems();

  registry.items = [blurFade, demo, invalidMarquee];
  registry.now += 10 * 60_000;
  await service.listRegistryItems();
  await setImmediate();
  assert.equal((await service.getRegistryItem(demo.name)).kind, "example");
});

test("a partial first load serves valid items and picks up repairs after one minute", async (t) => {
  const { registry, service } = mockRegistry(t, [invalidMarquee, demo]);
  assert.equal((await service.listRegistryItems({ kind: "example" })).total, 1);

  registry.items = [marquee, demo];
  registry.now += 60_000;
  await service.listRegistryItems();
  await setImmediate();
  assert.equal((await service.getRegistryItem("marquee")).name, marquee.name);
});
