import assert from "node:assert/strict";
import test from "node:test";
import { RegistryService } from "../dist/services/registry-service.js";

function catalog(t) {
  const items = [
    { name: "retro-grid", type: "registry:ui", description: "Scrolling grid" },
    { name: "marquee", type: "registry:ui", description: "Infinite scrolling" },
    { name: "client-tweet-card", type: "registry:ui" },
    { name: "animated-beam", type: "registry:ui", title: "Animated Beam" },
    { name: "button", type: "registry:style", description: "Scrolling logos" },
    {
      name: "marquee-logos", type: "registry:example",
      description: "A logo carousel", registryDependencies: ["@magicui/marquee"],
    },
    {
      name: "beam-demo", type: "registry:example",
      description: "Connect two elements", registryDependencies: ["animated-beam"],
    },
    {
      name: "grid-images", type: "registry:example",
      description: "Logo", registryDependencies: ["retro-grid"],
    },
    {
      name: "grid-slider", type: "registry:example",
      description: "Carousel", registryDependencies: ["retro-grid"],
    },
  ];
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ items }));
  return { service: new RegistryService(), fetch };
}

test("search ranks a single relevant example above separate partial matches", async (t) => {
  const { service, fetch } = catalog(t);
  const result = await service.searchComponents("Scrolling LOGOS carousel", 1);
  assert.equal(result.total, 2);
  assert.equal(result.items.length, 1);
  const [first] = result.items;
  assert.equal(first.name, "marquee");
  assert.equal(first.exampleName, "marquee-logos");
  assert.equal(first.docsUrl, "https://magicui.design/docs/components/marquee");
  assert.deepEqual(first.install, (await service.getRegistryItem("marquee")).install);
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(fetch.mock.calls[0].arguments[0], "https://magicui.design/registry.json");
});

test("search resolves component titles, use cases and shared documentation", async (t) => {
  const { service } = catalog(t);
  const exact = await service.searchComponents("Animated Beam");
  assert.equal(exact.items[0].name, "animated-beam");
  const query = await service.searchComponents("animated connections");
  assert.equal(query.items[0].exampleName, "beam-demo");
  const client = await service.searchComponents("client-tweet-card");
  assert.equal(client.items[0].docsUrl, "https://magicui.design/docs/components/tweet-card#clienttweetcard");
});

test("search returns components only and does not fill empty results", async (t) => {
  const { service } = catalog(t);
  for (const query of ["!!!", "a React component", "button", "unrelated"]) {
    assert.deepEqual(await service.searchComponents(query), { total: 0, items: [] });
  }
});
