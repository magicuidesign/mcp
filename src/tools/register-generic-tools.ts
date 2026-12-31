import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { ToolAnnotations } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { DEFAULT_EXAMPLE_LIMIT, registryService } from "../services/registry-service.js";
import { createErrorResponse, createTextResponse } from "./responses.js";

const listRegistryItemsSchema = z.strictObject({
  kind: z
    .string()
    .optional()
    .describe(
      "Kind of item to list, such as component, example, style, or a raw registry type like registry:ui. Defaults to component.",
    ),
  limit: z
    .number()
    .int()
    .min(1)
    .optional()
    .describe("Maximum number of items to return. Defaults to all matching items."),
  offset: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe("Pagination offset. Defaults to 0."),
});

const searchComponentsSchema = z.strictObject({
  query: z.string().trim().min(1).max(200).describe(
    "Component name or keywords for a use case, such as scrolling logos.",
  ),
  limit: z.number().int().min(1).max(20).default(5),
});

const getRegistryItemSchema = z.strictObject({
  name: z
    .string()
    .describe(
      "Registry item name from listRegistryItems, for example marquee. The @magicui/marquee form and the item registryUrl are also accepted.",
    ),
  includeSource: z
    .boolean()
    .optional()
    .describe("Include source code and, when available, CSS rules (css) and variables (cssVars)."),
  includeExamples: z
    .boolean()
    .optional()
    .describe(
      "For components, include example code and totalExamples, the number of examples before applying the limit.",
    ),
  exampleLimit: z
    .number()
    .int()
    .min(1)
    .default(DEFAULT_EXAMPLE_LIMIT)
    .describe(
      `Maximum number of examples to fetch in registry order when includeExamples is true. Defaults to ${DEFAULT_EXAMPLE_LIMIT}.`,
    ),
  includeRelated: z
    .boolean()
    .optional()
    .describe("Include related registry items such as examples or dependencies."),
});

const readOnlyRegistryToolAnnotations: ToolAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

export function registerGenericTools(server: McpServer) {
  server.registerTool(
    "listRegistryItems",
    {
      description:
        "Lists the name and description of Magic UI registry items, all components by default. Pick the items that fit from this list, then call getRegistryItem for install instructions, source, and examples.",
      inputSchema: listRegistryItemsSchema,
      annotations: readOnlyRegistryToolAnnotations,
    },
    async (args) => {
      try {
        const result = await registryService.listRegistryItems(args);
        return createTextResponse(result);
      } catch (error) {
        return createErrorResponse("Failed to list registry items", error);
      }
    },
  );

  server.registerTool(
    "searchComponents",
    {
      description:
        "Find Magic UI components by name or use case. Search component and example metadata for ranked matches with docs and install commands. Call getRegistryItem with a returned name or exampleName for code.",
      inputSchema: searchComponentsSchema,
      annotations: readOnlyRegistryToolAnnotations,
    },
    async ({ query, limit }) => {
      try {
        return createTextResponse(await registryService.searchComponents(query, limit));
      } catch (error) {
        return createErrorResponse("Failed to search components", error);
      }
    },
  );

  server.registerTool(
    "getRegistryItem",
    {
      description: "Gets detailed information for a single Magic UI registry item.",
      inputSchema: getRegistryItemSchema,
      annotations: readOnlyRegistryToolAnnotations,
    },
    async (args) => {
      try {
        const result = await registryService.getRegistryItem(args.name, {
          includeSource: args.includeSource,
          includeExamples: args.includeExamples,
          exampleLimit: args.exampleLimit,
          includeRelated: args.includeRelated,
        });
        return createTextResponse(result);
      } catch (error) {
        return createErrorResponse(
          `Failed to fetch registry item ${args.name}`,
          error,
        );
      }
    },
  );
}
