# `ft` command reference

Detail for every command in the FreeTicket CLI. Most commands hit the **B2B v1**
contract (`FT_API_URL` + `/api/v1`) and are **tenant-scoped**: each request sees
one workspace, and an id from another workspace returns `404` (anti-IDOR). With
nothing pinned the CLI repeats list requests over every stored account and every
workspace each one reaches, and tags the rows with where they came from. The `ft admin …` commands are the exception — a separate, cross-tenant
contract (`/api/admin`) with its own auth (see the Admin section below).

## Auth and config

| Command | Description |
|---|---|
| `ft signup --email <e> --name <n>` | Public, no stored account needed: creates the account and sends a verification email (which also sets the password); then `ft login`. `--workspace-name <n>` also creates the first workspace on the free Spark plan. Same `202` for an existing email. |
| `ft login` | Browser device flow: mints a session, validates it against `/me`, and **adds** it as an account in `~/.freeticket/config.json` (0600) named after its email. Other accounts stay; a stored account of the same user (or a lone legacy `default`) is replaced, so re-logging in after a `401` never duplicates. Pins no workspace. |
| `ft login --account <name>` | Same, stored under `<name>`; an existing account with that name is replaced. |
| `ft login --key ft_live_…` | CI/headless only: store a backend-issued token instead of the browser flow. |
| `ft login --workspace <id>` | Pin the new account to one workspace. |
| `ft login --read-only` | Ask for a read-only key: the browser approval page comes with "Solo lectura" ticked, and the CLI refuses to save the key (exits 1, nothing stored) unless `/me` reports `scope: read` (approver unticked the box, or `--key` is a write key). A read key gets `403` on every write. |
| `ft whoami` | One account: its user, role, `scope` (`read`/`write`) and `workspaces[]`. Several: one row per account (account, email, name, scope, workspaces); `--json` = array with `account` on each. |
| `ft config` | Effective config: `apiUrl`, `activeAccount`, and every stored account with its credential masked (`--json` for scripts). |
| `ft logout` | Removes the pinned account, or the only one. Several and none pinned → fails; use `--account <name>` or `--all`. |
| `ft account list` | Stored accounts (`*` = pinned): name, apiUrl, pinned workspace, masked session. Alias `ft accounts`. |
| `ft account use <name>` | Pin every command to one account. |
| `ft account clear` | Unpin: back to reading every account. |
| `ft account remove <name>` | Remove one stored account (= `ft logout --account <name>`). |
| `ft workspace list` | Workspaces every account in scope reaches (`account` column when several). |
| `ft workspace use <id\|slug>` | Pin one workspace (sent as `X-Workspace-Id`) and the account that reaches it. |
| `ft workspace clear` | Unpin workspaces (and the account): lists read everything again. |
| `ft workspace show` | Print the pinned (or default) workspace of the one account in scope. |
| `ft workspace create --name <n> --slug <s>` | Create your own workspace; the caller becomes its ADMIN. Goes into the caller's organization (plan quota: spark 1, star 3, icon 7) or a new one on Spark. Staff of another tenant get `409 ALREADY_HAS_ACCESS`. `--account` when several are stored. |

A config written by an older CLI (a single top-level `apiKey`) is read as the
account `default`. `FT_API_KEY` overrides every stored account and is the only
one in effect, so CI never fans out across logins on the machine; it keeps the
file's pinned workspace (`FT_WORKSPACE_ID` wins) and fails on `--account`.
When every account fails to answer, the command exits 1 naming each error.

**Fan-out rules.** With nothing pinned, lists and the row-shaped reports read
every account × every reachable workspace (a workspace shared by two accounts is
read once), tag rows `workspaceId`/`workspaceName` (+ `account` when several),
split `--limit` across all of them, and name a failing account/workspace on
stderr while the rest print. `--cursor` needs one workspace. Commands that are
not lists (get/create/update/delete, actions, `reports summary`, exports) need
exactly one account: with several stored and none pinned they fail with the
account names — pass `--account <name>`.

The credential acts as its owning user, **with that user's role**. A CI key is
never stored in plaintext on the backend (only its `sha-256`); prefix `ft_live_`.

## Roles

Hierarchy: `SUPER_ADMIN > ADMIN > STAFF > VIEWER`. Each endpoint requires a
minimum role; insufficient → `403`.

## Reads

| Command | Own flags | Role |
|---|---|---|
| `ft events list` | `--q <text>` (search) `--status DRAFT\|PUBLISHED\|SOLD_OUT\|CANCELLED\|COMPLETED` `--with-total` `--limit` `--cursor` | VIEWER |
| `ft events get <id>` | — | VIEWER |
| `ft ticket-types list` | `--event-date-id <id>` `--limit` `--cursor` | VIEWER |
| `ft ticket-types get <id>` | — | VIEWER |
| `ft sales list` | `--status` `--channel` `--event` `--event-date` `--reference` `--buyer` `--from` `--to` `--limit` `--cursor` | STAFF |
| `ft sales get <id>` | — | STAFF |
| `ft sales tickets <id>` | — (individual tickets/attendees of a sale; `voidedAt` = the organizer voided it: no entry, cannot be undone, and not a refund) | STAFF |
| `ft sales attempts <id>` | — (payment attempt history, newest first: declines, approvals, refunds) | STAFF |
| `ft tickets access <code>` | — (access status; does not admit) | STAFF |
| `ft plans list` · `get <id>` | `--limit` `--cursor` | VIEWER |
| `ft plans subscribers <id>` | — (subscribers/members of a plan) | VIEWER |
| `ft discounts list` | `--event` `--active true\|false` `--limit` `--cursor` | ADMIN |
| `ft webhooks list` | `--limit` `--cursor` (deliveries are paused platform-wide) | ADMIN |
| `ft site get` | — (configuration and public identity of the workspace's own site; `404` = no active site) | VIEWER |
| `ft venues list` · `get <id>` | `--limit` `--cursor` | VIEWER |
| `ft staff get <id>` | — | ADMIN |
| `ft staff list` | `--workspace-ids <ids>` (comma-separated, max 25 — one call, rows tagged by workspace) `--limit` `--cursor` | ADMIN |
| `ft settlements list` | `--event` `--status SENT\|AWAITING_PAYMENT\|PAID` `--limit` `--cursor` | ADMIN |
| `ft settlements get <id>` | — | ADMIN |
| `ft settlements document <id>` | `--proof <fileName>` (payment proof instead of the receipt) | ADMIN |
| `ft content-videos list` · `content-posts list` · `content-lives list\|get <id>` | `--limit` `--cursor` | ADMIN |
| `ft content-lives playback-token` | `--data` (signed playback token: 30 min live / 1 h video). Needs an enterprise service API key; `memberOnly` content also needs a buyer session | service key |
| `ft api-keys list` | `--limit` `--cursor` | VIEWER |
| `ft reports summary` | `--period 7d\|30d\|90d\|1y` | VIEWER |
| `ft reports financials` | `--event` `--past`, `--csv` \| `--json` | ADMIN |
| `ft reports by-event` | `--from` `--to` (UTC with `Z`, e.g. `2026-08-01T00:00:00Z`; a bare date is a `400`) `--status` | VIEWER |
| `ft reports timeseries` | `--interval day\|week\|month` (req), `--from` `--to` (UTC with `Z`) `--event` | VIEWER |
| `ft reports inventory` | `--event-id` `--event-date-id` `--from` `--to` `--include-drafts` `--group-by ticketType\|date\|event` | VIEWER |
| `ft reports reconciliation` | `--from` `--to` (req), `--match` `--provider` `--page` `--page-size` | ADMIN |
| `ft reports export buyers` · `attendees` | `--event` `--event-date` `--from` `--to` `--status`, `--csv` \| `--json` | ADMIN |
| `ft reports export subscribers` | `--csv` \| `--json` | ADMIN |
| `ft reports export reconciliation` | `--from` `--to` (req), `--match` `--provider`, `--csv` \| `--json` | ADMIN |

**Paid and complimentary tickets are counted apart.** In `reports summary`,
`by-event` and `timeseries`, `ticketsSold`, `salesCount` and `revenue` cover paid
sales only; `courtesyTickets` are the complimentary ones and `ticketsIssued`
both. In `reports financials` they are `unitsCourtesy`, and `courtesyCost` is
what they cost the organizer. In `reports export attendees`, `ticketKind` is
`paid` or `courtesy`, and voided tickets are left out.

`settlements` = what FreeTicket pays the organizer (authoritative, already
computed): `reference`, `status`, `amount`, `currency`, event/function,
`hasDocument`, `paymentProofs[].fileName`, `requestedAt`/`paidAt`. Download it
with `ft settlements document <id>`: it prints a **signed URL valid for 5
minutes**, not the file (the API answers 302 to private storage).

`reports financials` = one row per function with the full breakdown: `gross`,
`platformFee`, `facial`, `courtesyCost`, `paymentFee`, `gmf` (4x1000), `net`, plus
the linked `settlementStatus`/`settlementId`/`settlementAmount`. `net` is a live
estimate; once there is a settlement, `settlementAmount` is what it pays. Use it instead of
recomputing margins from `sales list` + payment-provider data — same numbers as
the Liquidaciones dashboard. `--past` narrows to functions that already happened
(the settleable ones).

`reconciliation` `--match` / `match_status` enum: `OK` · `MISSING_INVOICE`
(payment without invoice) · `MISSING_CUFE` (invoice without DIAN stamp) ·
`AMOUNT_MISMATCH` (MP amount ≠ sale) · `MISSING_PAYMENT`.

Any list also accepts `--csv` (CSV on stdout, columns = the table columns).

`ft raffles get <slug>` (enterprise service key, Legend plan) returns the form a
landing renders: `kind` (`raffle` draws a winner, `form` only collects
responses), `status` (`open`/`closed`), `closesAt`, `fields` in form order
(`select`/`radio`/`checkboxes` carry `options`; answers use the option `id`) and
`consents`. Entries and the winner are never exposed. Signing someone up
(`POST /raffles/{slug}/entries`) records that person's own consent: only through
`ft api`, and only with the person's explicit answers.

## Writes

Mutations take a JSON body via `--data` (inline `'{"k":1}'` or `@file.json`).
Destructive commands (`delete`, `events cancel`, `site update`, `staff set-access`,
`api-keys revoke`) confirm interactively unless `--yes` (and exit 1 when stdin isn't a TTY, so
they're safe in pipelines). The body shape is the request schema of the
matching endpoint in the OpenAPI contract — when unsure, check the spec, don't guess.

| Command | Args / body | Role |
|---|---|---|
| `ft events create` | `--data` (event create schema) | ADMIN |
| `ft events update <id>` | `--data` (partial) | ADMIN |
| `ft events delete <id>` | `--yes` to skip confirm | ADMIN |
| `ft events publish <id>` | — | ADMIN |
| `ft events cancel <id>` | `--yes` to skip confirm. Every date goes CANCELLED and the waiting room turns off; sales and tickets are kept, nothing is refunded | ADMIN |
| `ft event-dates list <eventId>` | — | VIEWER |
| `ft event-dates create <eventId>` | `--data` | ADMIN |
| `ft event-dates update <eventId> <dateId>` | `--data` | ADMIN |
| `ft event-dates delete <eventId> <dateId>` | `--yes` | ADMIN |
| `ft ticket-types create\|update <id>\|delete <id>` | `--data` (create/update), see [Ticket types](#ticket-types) | ADMIN |
| `ft plans create\|update <id>\|delete <id>` | `--data` (create/update). Turning on `benefitDiscount` needs `benefitDiscountPct` (1–100); `benefitFreeTicket` needs `benefitFreeTicketQty` (1–50) | ADMIN |
| `ft venues create\|update <id>\|delete <id>` | `--data` (create/update) | ADMIN |
| `ft sales create` | `--data` (`{buyer:{name,email,phone?}, items:[{ticketTypeId,quantity,seats?}], channel?, comp?, notes?}`). `seats` = seat labels, on numbered ticket types. `comp: true`: the attendee pays 0 and the organizer is charged a courtesy fee per ticket + VAT (`serviceFee`, `iva`), deducted from the settlement | ADMIN |
| `ft sales cancel <id>` | `--data '{"acknowledge_open_payment":true}'` when the payment is still open at the gateway | ADMIN |
| `ft tickets checkin <code>` | — (idempotent; re-running never double-admits) | STAFF |
| `ft tickets resend <code>` | — (resends the sale's confirmation email/QR) | ADMIN |
| `ft tickets reassign <code>` | `--data` (`{eventDateId?, ticketTypeId?, seatLabel?}`); with only `eventDateId` the type is matched by name on the new date (`422` if ambiguous: pass `ticketTypeId`). No price difference charged or refunded | ADMIN |
| `ft subscriptions cancel <id>` | — (idempotent; keeps the original cancel date) | ADMIN |
| `ft discounts create` | `--data` (`{code, type PERCENT\|FIXED, value, eventId? \| eventIds?, eventDateIds?, ticketTypeIds?, maxUses?, maxUsesPerCustomer?, untilEventStart?, startsAt?, endsAt?}`). Without events it works in the whole workspace; dates and types need their event too, at least one for each. `PERCENT` goes from 1 to 100 and `endsAt` after `startsAt`, or `422` | ADMIN |
| `ft discounts update <id>` | `--data` (`{active?, value?, maxUses?, maxUsesPerCustomer?, untilEventStart?, startsAt?, endsAt?}`). The events, dates and types of a code cannot be changed | ADMIN |
| `ft discounts delete <id>` | `--yes` to skip confirm | ADMIN |
| `ft webhooks create` | `--data` (`{url, events[], secret?}`) — returns `signingSecret` once. Nothing is delivered while deliveries are paused | ADMIN |
| `ft webhooks update <id>` | `--data` (`{url?, events?, active?}`) — keeps the `signingSecret` (delete + create would rotate it) | ADMIN |
| `ft webhooks delete <id>` | `--yes` to skip confirm | ADMIN |
| `ft site update` | `--data` (`{config?, identity?}`, or the output of `ft site get --json` once edited) `--yes`. Prints each change and asks. `config` is replaced whole; `identity` takes `bio` and `socials`. Changing a read-only field (`domain`, `status`, `identity.name`, `identity.logoUrl`) stops it with nothing saved | ADMIN |
| `ft staff create` | `--data` (`{"name","email"}`; a `role` here is a `422`: use `set-role` or `set-access` next) | ADMIN |
| `ft staff set-role <id>` | `--data` (`{"role"}`): `ADMIN` `STAFF` `VIEWER` `MERCH_MANAGER`. An ADMIN can only assign `STAFF` or `VIEWER` | ADMIN |
| `ft staff get-access <id>` | — (read; returns the current access and its `revision`) | ADMIN |
| `ft staff set-access <id>` | `--data` `--yes`, see [Staff access](#staff-access). Replaces everything | ADMIN |
| `ft staff delete <id>` | `--yes` to skip confirm. Revokes access to this workspace only; nobody can revoke themselves (`409`). Only a SUPER_ADMIN can revoke a platform admin (global `SUPER_ADMIN`/`ADMIN`/`MINCULTURA`) or an `OWNER`/`ADMIN` of the organization that owns the workspace — anyone else gets `403 TARGET_ROLE_FORBIDDEN`; a SUPER_ADMIN revoking an `OWNER`/`ADMIN` of the owning organization gets `409 TARGET_IS_ORG_ADMIN` and nothing changes, since they keep access through the organization | ADMIN |
| `ft content-posts create` | `--data` (`{type TEXT\|IMAGE\|ARTICLE, locked, title?, body?, content?, imageUrl?, eventId?, …}`); ARTICLE needs `title` + Markdown `body` | ADMIN |

### Ticket types

Fields worth knowing beyond `name`, `price`, `capacity` and the sale window:

| Field | Meaning |
|---|---|
| `priceStages` | Up to 5 prices **before** the final `price`, in order: `{name, price, endsAt?, quantity?}`, each with a date or a quantity cutoff. `quantity` adds up to `capacity` at most; `endsAt` goes before the event date and after the previous stage's. The list **replaces** all the stages: `[]` = fixed price, absent = keep |
| `maxPerCustomer` | Cap per buyer across all their orders (6 by default); `maxPerOrder` is per order |
| `instructions` | Shown to the buyer after paying |
| `membersOnlyEnabled` + `membersOnlyPlanId` | Only members of that plan can buy. The plan id is only accepted with `membersOnlyEnabled: true` |
| `imageUrl` · `sortOrder` · `accentColor` | Own image, display order, and one of `#FFD102` `#1EBBB2` `#8505DC` `#E5484D` `#000000` |
| `capacity` | On a seated event, assigning a new `seatsioCategoryKey` with nothing sold limits it to the seats of that zone: a smaller number is kept, a larger or missing one becomes the number of seats. `warnings[]` with `SEAT_MAP_UNREADABLE` = the map could not be read and `capacity` was not adjusted |

### Staff access

`ft staff set-access <id>` sets everything the person can do in the workspace.
**Whatever the body leaves out is removed**: read the current access first with
`ft staff get-access <id>`.

| Field | Values |
|---|---|
| `accessType` (required) | `admin` (everything; only a SUPER_ADMIN can grant it) · `validador` (door validation only) · `personalizado` (only the listed `sections`) · `lectura` (statistics of `viewerEventIds`) |
| `sections` | For `personalizado`: `inicio` `eventos` `validar` `ventas` `membresias` `contenido` `productos` `pagina_web` `comunicacion` `informes` `liquidaciones` `tienda` `perfil` |
| `validatorEventIds` | Events they can validate; empty = all of the workspace |
| `viewerEventIds` | Events whose statistics they read, for `lectura` |
| `expiresAt` | Last day of access, `YYYY-MM-DD`; null = permanent |
| `revision` | The one `get-access` returned. If the access changed since, `409 ACCESS_CHANGED` and nothing is written |

Nobody can change their own access (`409 SELF_ACCESS`).

## Service credentials (`ft api-keys …`)

Headless credential for CI / cron — no browser, no device flow. The plaintext
(`ft_live_…`) is shown **once**, in the `create` response.

```bash
ft api-keys create "finance-sync" --scope read   # scope: read (default) | write
ft api-keys list
ft api-keys revoke <id> --yes
```

`read` allows GET/HEAD only; `write` enables mutations subject to the user's
role. Use it with `--key ft_live_…` or `FT_API_KEY`.

## Admin (`ft admin …`) — separate contract `/api/admin`

A **second contract**, not `/api/v1`. It is **cross-tenant** (not workspace-scoped)
and uses a different auth: a **SUPER_ADMIN better-auth session**, not an API key.
The browser session is needed **once**, to mint a revocable platform token
(PAT); from then on operate with the token:

```bash
# 1. once: copy the `better-auth.session_token` cookie from an authenticated admin browser session
ft admin login --session <better-auth.session_token>   # validates vs /api/admin/me, stores 0600
# 2. mint a PAT (plaintext shown once) and use it from here on — no browser, fit for CI
ft admin tokens create --data '{"name":"ci"}'
export FT_ADMIN_TOKEN=<token>                          # sent as Authorization: Bearer, ahead of the cookie
```

`FT_ADMIN_TOKEN` wins over a stored session; `FT_ADMIN_SESSION` still works.
Revoke a token with `ft admin tokens revoke <id>`. Minting the first token stays a
human step on purpose (free-admin#673).

| Command | Own flags | Role |
|---|---|---|
| `ft admin login` · `logout` · `config` | `login --session <token>` (validated); `config` shows it masked | SUPER_ADMIN |
| `ft admin me` | — | SUPER_ADMIN |
| `ft admin workspaces list` | `--status` `--q` `--limit` `--cursor` | SUPER_ADMIN |
| `ft admin workspaces get <id>` | — | SUPER_ADMIN |
| `ft admin users list` | `--q` `--role` `--workspace` `--limit` `--cursor` | SUPER_ADMIN |
| `ft admin users get <id>` | — | SUPER_ADMIN |
| `ft admin workspaces create` | `--data` | SUPER_ADMIN |
| `ft admin workspaces update <id>` | `--data` (also `webTemplate`, `customDomain`, `customDomainVerifiedAt`) | SUPER_ADMIN |
| `ft admin workspaces plan <id>` | `--data '{"planSlug":"spark\|star\|icon\|legend"}'` `--yes`; assisted sale, no Stripe self-service | SUPER_ADMIN |
| `ft admin workspaces suspend <id>` | `--yes` to skip confirm | SUPER_ADMIN |
| `ft admin workspaces restore <id>` | — | SUPER_ADMIN |
| `ft admin workspaces plan-show <id>` | — (current plan + subscription; `stripeLinked`) | SUPER_ADMIN |
| `ft admin workspaces delete <id>` | `--yes` to skip confirm. Soft delete: must be suspended first, `409` with a CONFIRMED sale; does not cancel Stripe | SUPER_ADMIN |
| `ft admin users update <id>` | `--data` | SUPER_ADMIN |
| `ft admin plans list` · `get <id>` · `create` · `update <id>` | `--data` (create/update) | SUPER_ADMIN |
| `ft admin feature-flags list` | — (no pagination) | SUPER_ADMIN |
| `ft admin feature-flags set <key>` | `--data` (`{"scope","scopeId?","enabled"}`) | SUPER_ADMIN |
| `ft admin audit-log list` | `--actor` `--action` `--from` `--to` `--limit` `--cursor` | SUPER_ADMIN |
| `ft admin impersonate` | `--data` (`{"targetUserId","workspaceId?"}`) | SUPER_ADMIN |
| `ft admin impersonate-stop` | — | SUPER_ADMIN |
| `ft admin tokens list` | — (no pagination) | SUPER_ADMIN |
| `ft admin tokens create` | `--data` (`{"name","expiresAt?"}`) — plaintext shown once | SUPER_ADMIN |
| `ft admin tokens revoke <id>` | `--yes` to skip confirm | SUPER_ADMIN |

Without an admin session (`ft admin login` or `FT_ADMIN_SESSION`) the command
fails fast with a clear message. A missing/expired session returns `401`; a
non-SUPER_ADMIN session returns `403`. Admin lists also accept `--csv`.

## Raw access (`ft api …`)

Every operation of the B2B contract, with or without a dedicated command. One
request, one workspace (the pinned one, or `--workspace <id>`), the stored
credential of exactly one account (`--account <name>` when several are stored).

| Command | Description |
|---|---|
| `ft api --list [filter]` | The contract's operations (`method`, `path`, `operationId`), filtered by any word in them; `--json` for scripts. The footer names the contract version. |
| `ft api <method> <path>` | Calls the operation. `<path>` is the one under `/api/v1` (a leading `/api/v1` is dropped; `?a=b` in the path is kept). Refused before sending if the contract has no such route, naming the methods the path accepts when only the method is wrong. |
| `-q, --query <name=value>` | Query parameter, repeatable. |
| `-H, --header <name:value>` | Extra header, repeatable: `Idempotency-Key`, `X-Customer-Session`, `X-Purchase-Session`. |
| `-d, --data <json\|@file>` | JSON body. |
| `--yes` | Skip the confirmation every non-GET asks for (without a TTY the command refuses instead). |

Output is the response body as JSON (text bodies such as CSV exports as-is); a
302 to a signed download prints `{ "url": … }`. An API error exits 1 with its
`code`, like every other command.

## Global flags

| Flag | Effect |
|---|---|
| `--json` | Raw JSON to stdout (parseable). On **lists = data array only**; use `--raw` for the paginated envelope. |
| `--raw` | On lists: the full `{ data, page }` envelope (`page.nextCursor`/`hasMore`) for scripted pagination. |
| `--workspace <orgId>` | Only this workspace (mirrors `X-Workspace-Id`). On lists across several accounts it routes to the account that reaches it. |
| `--account <name>` | Only this stored account. Required on non-list commands when several are stored and none is pinned. |
| `--limit <n>` | Page size on lists, 1–100 (default 20). |
| `--cursor <id>` | Next page; the value comes from the `page.nextCursor` hint. `--all` auto-paginates. |

## Pagination

Lists return `{ data: [...], page: { nextCursor } }`. `--json` prints just the
`data` array; use **`--raw`** to read `page.nextCursor` from stdout (or `--all`
to fetch every page automatically):

```bash
first=$(ft sales list --raw --limit 100)
cursor=$(echo "$first" | jq -r '.page.nextCursor // empty')
[ -n "$cursor" ] && ft sales list --raw --limit 100 --cursor "$cursor"
```

## Errors

Uniform shape and exit code `1`:

```json
{ "error": { "code": "FORBIDDEN", "message": "...", "details": {} } }
```

| HTTP | Meaning | Action |
|---|---|---|
| `401` | Session missing/invalid/expired | Run `ft login` again — it replaces that account, no duplicate (CI: refresh the token). |
| `403` | Insufficient role for the endpoint | Log in as a higher-role user. |
| `404` | Resource outside the active workspace | Check `--workspace` / `--account` / `ft whoami`. |
| `409` | Conflicts with current state | Read `error.code` (e.g. `ITEM_ALREADY_CHECKED_IN`, `SEAT_NOT_AVAILABLE`, `ALREADY_HAS_ACCESS`). |
| `422` | Validation failed on a write | Read `details[]` (`path: message`) and fix `--data`. |
| `429` | Rate limited (`signup`, `staff create`, …) | Wait and retry; don't loop. |

## Data conventions

- **Money:** integer in the resource currency (`currency`, usually `COP`). Don't
  assume decimals; use the `currency` field to format.
- **Dates:** ISO 8601 in **UTC**. An event's local time depends on its time zone
  (IANA `timezone` on the event date), not the raw UTC.
- **camelCase:** API DTOs are camelCase even though the DB is snake_case.
