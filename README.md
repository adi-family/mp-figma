# Figma

Connect ADI agents and assistants to [Figma](https://developers.figma.com/docs/figma-mcp-server/) through Figma's official remote Model Context Protocol (MCP) server, and react automatically to Figma Webhooks v2 events. Inspect frames, components, design tokens, styles, and Code Connect mappings for accurate UI implementation.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `figma` | Figma's official Streamable HTTP MCP server (`https://mcp.figma.com/mcp`) |
| trigger | `figma-webhook` | Webhook trigger (`POST /api/hooks/figma-webhook`) that verifies the Figma `passcode`, emits `figma.<event_type>` ADI events, and optionally launches an agent |

## What it does

- **Design context** — Extract structured layout, auto-layout properties, typography, and spacing from Figma nodes.
- **Variables & tokens** — Read color, spacing, and theme variables from your design system.
- **Code Connect** — Map Figma components to real codebase components for higher-fidelity UI code.
- **Webhook automation** — Receive Figma Webhooks v2 (`FILE_COMMENT`, `FILE_UPDATE`, `LIBRARY_PUBLISH`, `FILE_VERSION_UPDATE`, `DEV_MODE_STATUS_UPDATE`), verify your webhook passcode, emit `figma.<event_type>` platform events, and optionally launch an agent.

## Install it

```sh
adi-mono marketplace install adi/figma
```

This registers:

1. The `figma` MCP server definition (`https://mcp.figma.com/mcp`, Streamable HTTP transport) in your ADI MCP store.
2. The `figma-webhook` webhook trigger (installed **disabled** by default).

Attach the MCP server to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp figma
```

Verify both elements:

```sh
adi-mono mcp show figma
adi-mono triggers show figma-webhook
```

## Configure the webhook trigger

1. **Register on ADI Relay and enable the trigger**:

```sh
adi-mono triggers save figma-webhook --enabled true \
  --extra relay=public-eu \
  --extra agent=<your-agent>
```

2. **Create a Figma webhook** — Register a webhook via `POST https://api.figma.com/v2/webhooks` pointing `endpoint` at your printed relay URL with a secret `passcode` and the `event_type` you want (such as `FILE_COMMENT` or `LIBRARY_PUBLISH`).

3. **Store the passcode in ADI** so `figma-webhook` verifies every delivery:

```sh
adi-mono secrets set FIGMA_WEBHOOK_PASSCODE "<your-figma-webhook-passcode>"
```

### Trigger settings (`[extra]`)

| key | default | description |
| --- | --- | --- |
| `passcode_env` | `FIGMA_WEBHOOK_PASSCODE` | Name of the ADI secret holding your Figma Webhooks v2 `passcode`. |
| `agent` | `""` | Optional ADI agent id to launch when a matching webhook arrives. |
| `events` | `file_comment,library_publish` | Comma-separated lowercased Figma `event_type` values that launch `agent` (`*` matches all). |
| `emit_events` | `true` | Emit `figma.<event_type>` events onto the ADI event bus. |

## Authentication (MCP)

- **Transport**: Streamable HTTP (`https://mcp.figma.com/mcp`)
- **Auth**: OAuth 2.1 — sign in with your Figma account when prompted. All access respects your Figma file permissions.

## Verify

Once connected and authenticated, try asking your agent:

> "Inspect this Figma frame URL and summarize its layout, colors, and typography."

## Links

- Official MCP documentation: https://developers.figma.com/docs/figma-mcp-server/
- Figma Webhooks v2 documentation: https://www.figma.com/developers/api#webhooks_v2
