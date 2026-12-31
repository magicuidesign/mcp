# ![Magic UI MCP](./public/mcp.png "Magic UI Model Context Protocol server")

[![npm version](https://img.shields.io/npm/v/%40magicuidesign%2Fmcp.svg)](https://www.npmjs.com/package/@magicuidesign/mcp)

The official [Magic UI](https://magicui.design/) MCP server lets your coding agent find React components and get install commands, source code, CSS, and examples directly from the registry.

## Quick start

Use **Node.js 22 or later**. Replace `cursor` with the CLI argument for your client.

```bash
npx @magicuidesign/cli@latest install cursor
```

<details>
<summary>Supported clients and CLI arguments</summary>

| Client | CLI argument |
| --- | --- |
| Antigravity | `antigravity` |
| Claude Desktop | `claude` |
| Cline | `cline` |
| Codex | `codex` |
| Cursor | `cursor` |
| Roo Code | `roo-cline` |
| VS Code | `vscode` |
| Windsurf | `windsurf` |

</details>

<details>
<summary>Manual setup</summary>

Configure your client to run `npx -y @magicuidesign/mcp@latest` over stdio.
If your client uses `mcpServers`, add the following entry to its configuration.

```json
{
  "mcpServers": {
    "magicuidesign-mcp": {
      "command": "npx",
      "args": [
        "-y",
        "@magicuidesign/mcp@latest"
      ]
    }
  }
}
```

See the [setup guide](https://magicui.design/docs/mcp) for VS Code and Codex configuration files.

</details>

## Try it

Restart your client and try either prompt. The first uses the same two components as the banner.

> Use Magic UI's Animated Beam to connect three app icons to a central logo over a Dot Pattern background. Show me the install commands and React code.

> Add a scrolling row of customer logos with Magic UI's Marquee. Pause it on hover.

## Read-only tools

### `searchComponents`

Describe a use case with keywords, such as `scrolling logo carousel`.
The server ranks components by matching words in names, descriptions and related examples.
It uses the cached registry. It doesn't send your search terms to another service.

Each result includes a documentation link and install command. If an example
matches additional words, pass its `exampleName` to `getRegistryItem` with
`includeSource: true` to read the example.

```json
{ "query": "scrolling logo carousel", "limit": 3 }
```

Queries accept 1 to 200 characters. The server returns up to 5 matches by
default. Set `limit` from 1 to 20.

### `listRegistryItems`

Lists all component names and descriptions by default. To list other items, set `kind` to a value from `availableKinds`. Use `limit` and `offset` to page through results.

### `getRegistryItem`

Pass a `name` from the list, such as `marquee`, to get the install command, registry URL, and dependencies.

- `includeSource: true` returns source code plus `css` and `cssVars` when available.
- `includeExamples: true` returns up to two component examples by default and the full count in `totalExamples`. Set `exampleLimit` to change the limit.
- `includeRelated: true` lists related examples or dependencies.

## Credits

Thanks to [@beaubhp](https://github.com/beaubhp) for creating the Magic UI MCP server.

[MIT License](./LICENSE.md)
