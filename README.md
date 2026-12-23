# @magicuidesign/mcp

[![npm version](https://img.shields.io/npm/v/%40magicuidesign%2Fmcp.svg)](https://www.npmjs.com/package/@magicuidesign/mcp)

Official Model Context Protocol (MCP) server for [Magic UI](https://magicui.design/).

<div align="center">
  <img src="https://github.com/magicuidesign/mcp/blob/main/public/mcp.png" alt="MCP" />
</div>

## Install MCP configuration

The MCP server requires Node.js 22 or later. If your client launches it with `npx`, make sure the client uses a compatible version.

This command configures Cursor. For other clients, replace `cursor` with the matching CLI argument from the table below.

```bash
npx @magicuidesign/cli@latest install cursor
```

### Supported Clients

| Client         | CLI argument  |
| -------------- | ------------- |
| Antigravity    | `antigravity` |
| Claude Desktop | `claude`      |
| Cline          | `cline`       |
| Codex          | `codex`       |
| Cursor         | `cursor`      |
| Roo Code       | `roo-cline`   |
| VS Code        | `vscode`      |
| Windsurf       | `windsurf`    |

## Manual Installation

If your client uses a JSON configuration with an `mcpServers` key, add the `magicuidesign-mcp` entry shown below.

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

Once your client connects to the Magic UI server, try one of these prompts.

- "Which Magic UI components can I use for a subtle grid background? Compare a static option with an animated one."
- "Show me how to install Magic UI's Marquee and use it in React to scroll customer logos. Pause the animation on hover."
- "Use Magic UI's Blur Fade to reveal the page heading first, then the subtitle 200 ms later."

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
