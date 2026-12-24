<div align="center">

# FreeTicket Agent Skills

[![License: MIT](https://img.shields.io/badge/License-MIT-07C2BA.svg)](./LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/AppFreeticket/agent-skills)](https://github.com/AppFreeticket/agent-skills/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/AppFreeticket/agent-skills)](https://github.com/AppFreeticket/agent-skills/commits/main)

**Skills that let your AI agent operate and grow [FreeTicket](https://appfreeticket.com) — the LATAM (Colombia-first) ticketing platform.**

Drive the `ft` CLI, read and mutate real account data, and write/audit events in
FreeTicket's brand voice. Installable with [`npx skills`](https://skills.sh) for
Claude Code, Cursor, and any agent that reads markdown skills.

**[Documentation](https://docs.appfreeticket.com/mcp/skills)** · [Event ticketing API](https://docs.appfreeticket.com/guides) · [MCP server](https://docs.appfreeticket.com/mcp)

</div>

---

## Quick Start

```bash
# Install a specific skill (recommended)
npx skills add AppFreeticket/agent-skills@freeticket-cli
npx skills add AppFreeticket/agent-skills@freeticket-mcp
npx skills add AppFreeticket/agent-skills@freeticket-eventos

# List what's in the repo
npx skills add AppFreeticket/agent-skills -l
```

Or install **all three skills plus the MCP server at once** — this repo is also a
plugin under the [Agent Plugins 1.0.0](https://agent-plugins.org) standard
(`plugin.json` + `skills/` + `mcp.json` at the root):

```bash
# Claude Code
/plugin marketplace add AppFreeticket/agent-skills
/plugin install freeticket@freeticket
```

Any Agent-Plugins-compatible client can read the same manifests. The plugin
wires the `freeticket` MCP server over its hosted endpoint and authorizes in the
browser on first use — no keys to paste, nothing to install.

Skills install into `~/.claude/skills/` (global) or the project's `.claude/skills/`.
The agent loads each skill's `name` + `description` and opens the body only when
your prompt matches it ([progressive disclosure](https://agentskills.io/specification)).

---

## What are Skills?

Skills are **markdown files** that give an AI agent focused knowledge and
workflows. Add them to your project; the agent picks the right skill from your
prompt and applies it — here, that means knowing how to drive the `ft` CLI, what
FreeTicket's product rules are, and how to write copy in the right voice. They
turn a general agent into one that can actually operate your FreeTicket workspace.

### Works with any AI tool

These are plain markdown following the [Agent Skills spec](https://agentskills.io/specification) —
not tied to one vendor. Use them in any AI coding tool or assistant:

- **Native skill support** (auto-loaded): Claude Code, Cursor, Windsurf, Cline,
  and any agent that reads a `skills/` directory — install with `npx skills add …`.
- **OpenAI Codex / Cursor / any AGENTS.md-based agent:** point the agent at the
  `SKILL.md` (or reference it from your `AGENTS.md`), e.g.
  `See skills/freeticket-cli/SKILL.md for how to drive the ft CLI.` The agent
  reads it as context and runs the `npx @freeticket/cli@latest` commands from the
  terminal — no plugin needed.
- **Anything else** (ChatGPT, Claude.ai, Gemini, Copilot Chat, v0, Bolt, Lovable…):
  paste the relevant `SKILL.md` into the chat as context. The CLI runs the same
  everywhere via `npx @freeticket/cli@latest <command>` — no install, no lock-in.

The only requirement is a terminal where the agent (or you) can run `npx`.

---

## Skills Overview

**3 skills.** They compose: `freeticket-eventos` pulls live data before it
audits, through `freeticket-cli` in a terminal or `freeticket-mcp` in a chat
client. `freeticket-cli` and `freeticket-mcp` are the same B2B contract from two
directions — the CLI for terminals and scripts, the MCP server for chat clients.

| Skill | Scope | Install |
|---|---|---|
| [`freeticket-cli`](./skills/freeticket-cli) | Drive the official `ft` CLI (`@freeticket/cli`): log in (browser device flow), list/inspect **and** create/update/delete events, dates, ticket types, sales, membership plans, venues, staff and their access, webhooks; edit the workspace's own site; publish or cancel events; create and cancel sales; reassign tickets to another date; run CFO reconciliation; export anything to CSV. Superadmin via `ft admin …`. `--json`/`--csv` for automation. | `npx skills add AppFreeticket/agent-skills@freeticket-cli` |
| [`freeticket-mcp`](./skills/freeticket-mcp) | Connect to and operate the official MCP server (`@freeticket/mcp`): local stdio setup, remote connectors on claude.ai via the embedded OAuth 2.1 server, the three credential layers (anonymous B2C → workspace B2B → superadmin), all 251 tools, and the MCP Apps view that renders lists and reports inside the host. | `npx skills add AppFreeticket/agent-skills@freeticket-mcp` |
| [`freeticket-eventos`](./skills/freeticket-eventos) | Event & community advisor: applies FreeTicket's brand voice and real product rules (visibility, member-gated presales, platform fee, time zone, required ticket fields), and **audits events with live data** (via `ft`) to recommend sales and retention improvements. | `npx skills add AppFreeticket/agent-skills@freeticket-eventos` |

---

## Usage

Ask your agent in natural language — it picks the right skill. Examples:

| You say | Skill |
|---|---|
| "How many sales do I have?" / "List my events" / "Export buyers" | `freeticket-cli` |
| "Create an event" / "Publish it" / "Give Ana two courtesy tickets" / "Raise a ticket price" | `freeticket-cli` |
| "Run the CFO reconciliation" / "Suspend a tenant" / "Set a feature flag" | `freeticket-cli` (incl. `ft admin …`) |
| "Automate this report" / "Give me `--json` for `jq`" / "Configure my API key" | `freeticket-cli` |
| "Add FreeTicket to Claude Desktop" / "Set up the MCP connector on claude.ai" | `freeticket-mcp` |
| "Why do I only see the public tools?" / "Which MCP tool edits my site?" | `freeticket-mcp` |
| "Write the description for this event" / "Improve my event copy" | `freeticket-eventos` |
| "Why isn't this event selling?" / "Audit my event" | `freeticket-eventos` (pulls data via `ft`) |
| "How do I grow and retain my audience?" / "Recommend a presale strategy" | `freeticket-eventos` |

---

## Language note

The skill **instructions** are in English for global reuse, but the
**buyer-facing copy** `freeticket-eventos` produces is in **neutral Spanish**
(tú / impersonal, never voseo) — FreeTicket is a LATAM, Colombia-first platform.
See [`references/language.md`](./skills/freeticket-eventos/references/language.md).

---

## Structure

```
agent-skills/
└── skills/
    ├── freeticket-cli/
    │   ├── SKILL.md
    │   └── references/commands.md
    ├── freeticket-mcp/
    │   ├── SKILL.md
    │   └── references/tools.md      # 251 tools + what is deliberately absent
    └── freeticket-eventos/
        ├── SKILL.md
        └── references/
            ├── language.md     # brand voice, neutral-Spanish copy
            └── audit.md        # pull data with ft + heuristics + community
```

---

## Standards conformance

This repo is a plugin twice over, on purpose.

| Manifest | Standard | Consumer |
|---|---|---|
| `plugin.json` + `mcp.json` | [Agent Plugins 1.0.0](https://agent-plugins.org/specification) | any conforming client |
| `.claude-plugin/plugin.json` + `marketplace.json` | Claude Code's own plugin format | Claude Code |

The two describe the same plugin and the same MCP server, and they are expected
to differ in exactly one place: the transport is spelled `streamable-http` under
the Agent Plugins schema and `http` under Claude Code's. Same transport, two
vocabularies. **Everything else must match** - name, version, server URL.

Nothing is generated here and there is no build step, so that consistency is
checked instead:

```bash
node scripts/validate-plugin.mjs
```

It validates the closed manifest schema (only the ten permitted top-level
fields), the `mcp.json` shape and its transport variants, the schema-version
match between the two files, skill discovery (`skills/*/SKILL.md`), and the
cross-manifest identity. CI runs it on every push and pull request, so a typo
in a transport type fails here rather than in someone else's terminal at
install time.

### Commands and tools that exist

```bash
node scripts/check-surface.mjs
```

It fails if a skill names an `ft` command, a flag or an MCP tool that does not
exist, or if `references/tools.md` is missing a tool or has its arguments wrong.
It compares against `scripts/surface.json`, a versioned list, so CI downloads no
other repo. When the CLI or the MCP server changes, check out the version you are
documenting in both repos, run `pnpm install && pnpm generate` in each, and
rewrite the list:

```bash
../cli/node_modules/.bin/tsx scripts/update-surface.mjs ../cli ../mcp
```

The file records the commit and contract versions it came from. The check says
what to fix next; it cannot tell that the list itself is old.

## Related

- CLI: [`@freeticket/cli`](https://github.com/AppFreeticket/freeticket-cli) (binary `ft`)
- MCP server: [`@freeticket/mcp`](https://github.com/AppFreeticket/freeticket-mcp)
- B2B API v1: OpenAPI 3.1 contract at `GET /api/v1/openapi.json`

## License

[MIT](./LICENSE) © FreeTicket
