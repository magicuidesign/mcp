import type { ZodType, ZodTypeDef } from "zod";
import type {
  RegistryEntry,
  RegistryExample,
  RegistryExampleDetail,
  RegistryItemDetail,
} from "../domain/registry.js";
import {
  ExampleComponentSchema,
  ExampleDetailSchema,
  RegistryEntrySchema,
  RegistryItemDetailSchema,
  RegistryResponseSchema,
} from "./schemas.js";

const REGISTRY_URL = "https://magicui.design/registry.json";
export const REGISTRY_ITEM_BASE_URL = "https://magicui.design/r";
const REQUEST_TIMEOUT_MS = 10_000;

async function fetchJson<T>(
  url: string,
  schema: ZodType<T, ZodTypeDef, unknown>,
  errorLabel: string,
): Promise<T> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch ${errorLabel}: ${response.statusText} (Status: ${response.status})`,
    );
  }

  const data: unknown = await response.json();
  return schema.parse(data);
}

export function buildRegistryItemUrl(name: string): string {
  return `${REGISTRY_ITEM_BASE_URL}/${name}.json`;
}

export async function fetchRegistry() {
  return fetchJson(REGISTRY_URL, RegistryResponseSchema, "registry.json");
}

function parseRegistryEntries(items: unknown[]) {
  return items.flatMap((item) => {
    const parsedEntry = RegistryEntrySchema.safeParse(item);
    return parsedEntry.success ? [parsedEntry.data] : [];
  });
}

export async function fetchRegistryEntries(): Promise<{
  entries: RegistryEntry[];
  isPartial: boolean;
}> {
  const registry = await fetchRegistry();
  const entries = parseRegistryEntries(registry.items);

  if (entries.length === 0) {
    throw new Error("registry.json contains no valid items");
  }

  return { entries, isPartial: entries.length < registry.items.length };
}

export async function fetchRegistryItemDetails(
  name: string,
): Promise<RegistryItemDetail> {
  return fetchJson(
    buildRegistryItemUrl(name),
    RegistryItemDetailSchema,
    `registry item ${name}`,
  );
}

export function parseExampleComponents(entries: RegistryEntry[]): RegistryExample[] {
  return entries.flatMap((item) => {
    if (item.type !== "registry:example") {
      return [];
    }

    const parsedExample = ExampleComponentSchema.safeParse({
      name: item.name,
      type: item.type,
      description: item.description,
      registryDependencies: item.registryDependencies,
    });

    return parsedExample.success ? [parsedExample.data] : [];
  });
}

export async function fetchExampleDetails(
  exampleName: string,
): Promise<RegistryExampleDetail> {
  return fetchJson(
    buildRegistryItemUrl(exampleName),
    ExampleDetailSchema,
    `example ${exampleName}`,
  );
}
