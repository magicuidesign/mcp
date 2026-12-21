# @magicuidesign/mcp

[![npm version](https://img.shields.io/npm/v/%40magicuidesign%2Fmcp.svg)](https://www.npmjs.com/package/@magicuidesign/mcp)

Official ModelContextProtocol (MCP) server for [Magic UI](https://magicui.design/).

<div align="center">
  <img src="https://github.com/magicuidesign/mcp/blob/main/public/mcp.png" alt="MCP" />
</div>

## Install MCP configuration

The MCP server requires Node.js 22 or later. If your client launches it with `npx`, make sure the client uses a compatible version.

```bash
npx @magicuidesign/cli@latest install <client>
```

### Supported Clients

- [x] cursor
- [x] windsurf
- [x] claude
- [x] cline
- [x] roo-cline

## Manual Installation

Add to your IDE's MCP config:

```json
{
  "mcpServers": {
    "magicuidesign-mcp": {
      "command": "npx",
      "args": ["-y", "@magicuidesign/mcp@latest"]
    }
  }
}
```

## Example Usage

Once configured, you can questions like:

> "Make a marquee of logos"

> "Add a blur fade text animation"

> "Add a grid background"

## Available Tools

The server provides the following tools callable via MCP:

| Tool Name       | Description                                                                                                                                                                                                                                                                                                                                                                                             |
|-----------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `listRegistryItems` | Lists the name and description of Magic UI registry items. Returns all components by default, with optional `kind`, `limit`, and `offset`. |
| `getRegistryItem` | Returns details for a single registry item, including install instructions and optional source, related items, and examples. |

### Browse the registry in pages

Without a `limit`, `listRegistryItems` returns all remaining matching items.
To browse components ten at a time, call it with:

```json
{"kind": "component", "limit": 10}
```

If `hasMore` is `true`, pass the response's `nextOffset` as `offset` in the
next call, keeping the same `kind` and `limit`. Use `availableKinds` from the
response to see other kinds you can request.

Pass a result's `name` to `getRegistryItem`. Set `includeSource` to `true` to
fetch source code, or `includeExamples` to `true` to fetch examples for a
component. Leave both off if you only need the details and install command.

## MCP Limitations

Some clients have a [limit](https://docs.cursor.com/context/model-context-protocol#limitations) on the number of tools they can call. The server keeps a small generic tool surface and reads directly from the live Magic UI registry, rather than relying on hardcoded category buckets. Broad semantic discovery concepts such as `widgets`, `media`, or `devices` are not currently modeled as first-class categories in the MCP API.

## Credits

Big thanks to [@beaubhp](https://github.com/beaubhp) for creating the MCP server 🙏

[MIT](https://github.com/magicuidesign/mcp/blob/main/LICENSE.md)
