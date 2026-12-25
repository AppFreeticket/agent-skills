# Changelog

All notable changes to the `freeticket` plugin are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) · versioning: semver.

The skills in this plugin are instructions an agent executes, so a content
change can alter behavior as much as a code change would. That is what this
file is for.

## [Unreleased]

Needs `@freeticket/cli` 0.18.0 and `@freeticket/mcp` 0.26.0.
Contracts B2B 1.99.2 · superadmin 1.12.0 · public 0.13.1.

### Added
- **`freeticket-cli`**: `ft site get` and `ft site update`, `ft staff set-access`
  and `ft login --read-only`, with the rule that the agent never drops that flag
  to get past a `403`. A "Before you write" section for the writes that do more
  than their name says.
- **`freeticket-mcp`**: `site_put` and its two calls; 252 tools.
- Both: reading a staff member's access before replacing it (`ft staff get-access`,
  `staff_access_get`) and its `revision`; discount codes limited by event, date,
  ticket type and person.
- Both: price stages and the other new ticket type fields, seat labels on
  `sales create`, the fee an organizer pays for complimentary tickets, voided
  tickets, and webhook deliveries being paused.
- `scripts/check-surface.mjs`, in CI: fails when a skill names an `ft` command, a
  flag or an MCP tool that does not exist. `scripts/update-surface.mjs` rewrites
  the list it compares against.

### Fixed
- **`freeticket-cli`**: `ft staff create` takes `name` and `email`; the documented
  `role` was a 422. `reports by-event` and `reports timeseries` need UTC instants
  with `Z`; the recipes used bare dates, a 400. `POST /sales` does accept an
  `Idempotency-Key`, through `ft api`.
- **`freeticket-mcp`**: arguments of eight tools; 58 tools have a view, not 29; the
  consent page has no workspace field.
- **`freeticket-eventos`**: the service fee depends on the plan, it is not always
  10%; ticket types do have a second copy field, `instructions`.
- README: tool counts, and no refund examples.

## [0.3.2] - 2026-12-08

### Changed
- Resubmission for the OpenAI plugin review. Pairs with `@freeticket/mcp`
  removing the API-key form from the OAuth consent page (4.2) and marking every
  update that can overwrite or clear content `destructiveHint: true` (6.3).
- **`freeticket-mcp`**: `references/tools.md` marks those updates ⚠; the skill
  no longer mentions the consent page's "Advanced options".
- **`freeticket-mcp`**: `references/tools.md` regenerated from the server's tool
  registry for `@freeticket/mcp` 0.25.0 — 250 tools (was 117 at 0.15.0),
  contracts B2B 1.63.0 · superadmin 1.9.0 · public 0.11.1, with the buyer,
  buyer-community and superadmin layers, and the full "not exposed, on
  purpose" list (refunds, digital goods, buyer consents such as
  `POST /raffles/{slug}/entries`). The `sales_create` note now says the API
  accepts `Idempotency-Key` but the tool does not send it yet. SKILL.md counts
  and layers follow.
- **`freeticket-cli`**: documents `ft` ≥ 0.16.0 against B2B 1.63.0 / admin
  1.9.0: `ft api <method> <path>` (raw access to every contract operation,
  validated against the contract, writes confirmed) and `ft raffles get`.

### Fixed
- **`freeticket-mcp`**: the multi-workspace rule matches the server — without a
  pin, reads cover every reachable workspace; reports take `workspace` too; and
  `verbose: true` is documented for trimmed rows such as `events_list` (#16).
- **`freeticket-cli`**: the admin auth passage no longer calls the browser
  session an MVP: it is used once to mint a PAT with `ft admin tokens create`,
  then `FT_ADMIN_TOKEN` (#22).

### Removed
- Refunds are no longer taught by the plugin, after OpenAI's plugin review
  (5.1-5.2) rejected them: `freeticket-mcp` drops `sales_refund` (the MCP no
  longer exposes it) and `freeticket-cli` drops `ft sales refund`. Both
  skills send the human to the FreeTicket dashboard. Plugin 0.3.1.

### Changed
- **`freeticket-cli`**: `ft staff delete` documents the target-role ceiling of
  API 1.43.0 — `403 TARGET_ROLE_FORBIDDEN` (was `403 FORBIDDEN`) when a
  non-SUPER_ADMIN targets a platform admin or an owner/admin of the owning
  organization, and `409 TARGET_IS_ORG_ADMIN` when a SUPER_ADMIN targets an
  owner/admin of the owning organization.

### Added
- Codex compatibility manifest and portable OpenAI listing metadata for the
  remote-MCP plugin, aligned with version 0.3.1 and the existing Claude manifest.
- Validation of OpenAI presentation, starter prompts, component paths and
  cross-manifest identity. Missing listing assets are reported before submission.

## [0.3.0] - 2026-10-20

### Changed
- **`freeticket-cli` now documents `ft` ≥ 0.11.1 against contract B2B 1.20.0 /
  admin 1.5.1** (was 0.10.0 against 1.7.0 / 1.3.0). New commands:
  `ft events cancel`, `ft sales attempts`, `ft tickets reassign`,
  `ft staff get|delete`, `ft webhooks update`, `ft settlements get`,
  `ft content-posts create` (plus the existing `content-*` reads, which the skill
  never listed), `ft workspace create`, `ft signup`, and
  `ft admin workspaces plan-show|delete`. Lists every command that asks for
  confirmation (`--yes` skips it), when the update notice stays quiet
  (`--json`/`--raw`/`--csv`, CI, no TTY, `FT_NO_UPDATE_CHECK=1`), and the
  `409`/`429` errors.
- **`freeticket-mcp` now documents `@freeticket/mcp` 0.15.0** (freeticket-mcp#27):
  117 tools (B2B 88, superadmin 23, public 6) against contracts 1.20.0 / 1.5.1 /
  0.9.1. New tools: `events_cancel`, `sales_attempts`, `tickets_reassign`,
  `staff_get`, `staff_delete`, `webhooks_update`, `settlements_get`,
  `content_posts_create`, `workspaces_create`, `customer_order_pending`,
  `customer_order_get`, `customer_order_release`, `admin_workspaces_plan_get`,
  `admin_workspaces_delete` (⚠ on `events_cancel`, `staff_delete`,
  `customer_order_release`, `admin_workspaces_delete`). `ticket_types_create`
  `currency` is `COP` only. "Not exposed" now lists sign-up, buyer auth and the
  headless checkout, and the MCP-vs-CLI table says `ft signup` has no tool.

### Fixed
- **Partial refunds were documented as `{"amount": …}`,** which the contract
  never accepted (`SaleRefundRequest` is `additionalProperties: false`, so it was
  a guaranteed 422). Contract 1.20 refunds per ticket: `{"items":[<sale item
  id>]}`, with `block_seats` to keep refunded numbered seats off sale.
- **`recommendations` was documented as a mandatory ticket field and does not
  exist.** The B2B contract has no such field on `TicketTypeCreate`, and
  `additionalProperties: false` means sending one fails with a 422. The
  what-the-attendee-should-know copy belongs at the end of the ticket
  `description`, which is the only copy field the schema has. Also corrected:
  `description` is optional in the schema (we still treat it as required by
  editorial policy, which is a different claim).
- **`ft api-keys create` example used `--name`,** which does not exist - the
  command takes the name as a positional argument.
- **Aligned the plugin description** between `plugin.json` and
  `.claude-plugin/plugin.json`, which had drifted apart.

### Added
- **`freeticket-cli`: several accounts, and "everything" as the default
  scope.** Documents `ft login --account`, `ft account list|use|clear|remove`,
  `--account <name>`, and that with nothing pinned every list and row-shaped
  report reads all accounts and all their workspaces (rows tagged `account` /
  `workspaceName`). Mutations need exactly one account when several are stored;
  `FT_API_KEY` stays a single CI account. Also reflects that login no longer
  pins the first workspace.
- **`scripts/validate-plugin.mjs`** - validates the repo against the
  [Agent Plugins specification](https://agent-plugins.org/specification) 1.0.0:
  the closed manifest schema, the `mcp.json` shape and transport types, skill
  discovery, and consistency between the spec manifests and Claude Code's own.
  Runs in CI on every push and pull request.
- **A warning that `sales create` / `sales_create` is not idempotent** in both
  the CLI and MCP skills. `POST /sales` takes no `Idempotency-Key`, so a blind
  retry after a timeout creates a second real sale. Tracked upstream as
  AppFreeticket/free-admin#677.

## [0.2.0]

Plugin distribution (Agent Plugins 1.0.0 + Claude Code marketplace), three
skills: `freeticket-cli`, `freeticket-mcp`, `freeticket-eventos`.

## [0.1.1]

First public release.
