# Figma MCP

Connect ADI agents and assistants to [Figma](https://developers.figma.com/docs/figma-mcp-server/) through Figma's official remote Model Context Protocol (MCP) server. Inspect frames, components, design tokens, styles, and Code Connect mappings for accurate UI implementation.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `figma` | Figma's official Streamable HTTP MCP server (`https://mcp.figma.com/mcp`) |

## What it does

- **Design context** — Extract structured layout, auto-layout properties, typography, and spacing from Figma nodes.
- **Variables & tokens** — Read color, spacing, and theme variables from your design system.
- **Code Connect** — Map Figma components to real codebase components for higher-fidelity UI code.

## Install it

```sh
adi-mono marketplace install adi/figma
```

This registers the `figma` MCP server definition (`https://mcp.figma.com/mcp`, Streamable HTTP transport) in your ADI MCP store.

Attach it to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp figma
```

Verify the server definition:

```sh
adi-mono mcp show figma
```

## Authentication

- **Transport**: Streamable HTTP (`https://mcp.figma.com/mcp`)
- **Auth**: OAuth 2.1 — sign in with your Figma account when prompted. All access respects your Figma file permissions.

## Verify

Once connected and authenticated, try asking your agent:

> "Inspect this Figma frame URL and summarize its layout, colors, and typography."

## Links

- Official MCP documentation: https://developers.figma.com/docs/figma-mcp-server/
