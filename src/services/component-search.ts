import type { RegistryCatalogItem, RegistrySnapshot } from "../domain/registry.js";

const words = /[a-z0-9]+/g;
const plural = /([^s])s$/;
const variants = new Map([
  ["animated", "animate"],
  ["animation", "animate"],
  ["connection", "connect"],
  ["connecting", "connect"],
  ["scrolling", "scroll"],
]);
const ignored = new Set([
  "a", "an", "and", "between", "component", "for", "in", "of", "on", "react", "the", "to", "with",
]);

function terms(value: string) {
  return new Set(
    (value.toLowerCase().match(words) ?? [])
      .map((term) => term.length > 3 ? term.replace(plural, "$1") : term)
      .map((term) => variants.get(term) ?? term)
      .filter((term) => !ignored.has(term)),
  );
}

function keywords(item: RegistryCatalogItem) {
  return terms(`${item.name} ${item.title} ${item.description ?? ""}`);
}

export function findComponents(
  query: string,
  catalog: RegistryCatalogItem[],
  snapshot: RegistrySnapshot,
) {
  const search = [...terms(query)];
  if (!search.length) return [];

  const byName = new Map(catalog.map((item) => [item.name, item]));
  const normalized = query.trim().toLowerCase();
  return catalog.flatMap((item) => {
    if (item.kind !== "component") return [];

    const exact = [item.name, item.title.toLowerCase()].includes(normalized);
    const name = terms(item.name);
    const component = keywords(item);
    const missing = search.filter((term) => !component.has(term));
    const matches = search.length - missing.length;
    const nameHits = search.filter((term) => name.has(term)).length;

    // Score one real example at a time. A large demo catalog should not
    // outrank a component that meets the request in a single example.
    let exampleName: string | undefined;
    let extra = 0;
    for (const key of snapshot.exampleNamesByComponent.get(item.name) ?? []) {
      const example = byName.get(key);
      if (extra === missing.length) break;
      if (example) {
        const exampleTerms = keywords(example);
        const hits = missing.filter((term) => exampleTerms.has(term)).length;
        if (hits > extra) {
          exampleName = key;
          extra = hits;
        }
      }
    }

    const coverage = matches + extra;
    if (!exact && !coverage) return [];
    const score = coverage + nameHits;
    return [{ item, exact, score, nameHits, matches, exampleName }];
  }).sort((left, right) =>
    Number(right.exact) - Number(left.exact) ||
    right.score - left.score ||
    right.nameHits - left.nameHits ||
    right.matches - left.matches ||
    left.item.name.localeCompare(right.item.name),
  );
}
