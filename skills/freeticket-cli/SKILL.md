---
name: freeticket-cli
description: Drive the official FreeTicket CLI (binary `ft`, npm `@freeticket/cli`) to operate a workspace from the terminal — log in through the browser (device flow), list/inspect AND create/update/delete events, dates, ticket types, sales, membership plans, venues, staff and their access, discount codes and webhooks; read and edit the workspace's own site; publish or cancel events; create/cancel sales and read their payment attempts; check tickets in at the door, resend QRs and reassign tickets to another date; list a sale's tickets, a plan's subscribers, cancel subscriptions; publish content posts; run reports (summary, by-event, timeseries, inventory, per-function financials, CFO reconciliation); read settlements paid to the organizer; mint headless service API keys; sign up and create your own workspace; and export buyers/attendees/subscribers to CSV. Superadmin (`ft admin …`) manages tenants, users, platform plans, feature flags and impersonation. Use it when the user wants to read OR mutate their FreeTicket account from the terminal, run `ft <command>`, automate with `--json`/`jq` or `--csv`, manage the session/workspace, send feedback/suggestions (filed as GitHub issues on the right repo), or when another skill needs live data or actions on the B2B v1 backend.
---

# FreeTicket CLI (`ft`)

`ft` is FreeTicket's terminal client. It consumes the **B2B REST API v1** and is
generated from its OpenAPI 3.1 contract, so every endpoint exists as a command.
**Reads and writes both work**: every resource has `list`/`get` plus
`create`/`update`/`delete` and resource actions (`events publish`/`cancel`,
`sales cancel`/`attempts`, `tickets reassign`, `staff set-role`), and every list takes `--csv`. The CLI
mirrors what the web app does — anything you can do on the page, you can do here.

## When to use this skill

- The user wants real data: "how many sales do I have?", "list my events", "export buyers".
- The user wants to **change** something: "create an event", "publish it", "raise a ticket-type price", "suspend a tenant".
- You need to run `ft ...` or automate a report/mutation for `jq`/scripts.
- Manage the session (`ft login`/`logout`/`config`), several accounts (`ft account`), or narrow to one workspace.
- Another skill (e.g. `freeticket-eventos`) needs live data to audit or an action to perform.

## Setup (once)

```bash
# No install needed (Node >= 20). Always pin @latest so you never hit a stale
# npx cache or an old global build:
npx @freeticket/cli@latest login       # browser device flow: prints a code,
                                       # opens the browser, you approve, done.
                                       # CI/automation: … login --key ft_live_xxxxx
npx @freeticket/cli@latest whoami      # user + accessible workspaces

# Optional global install for a short `ft` alias:
npm install -g @freeticket/cli@latest && ft whoami
```

> Throughout this skill, **`ft <command>` is shorthand for
> `npx @freeticket/cli@latest <command>`** — use the `npx …@latest` form unless
> the CLI is installed globally. Pinning `@latest` matters: a user on an older
> version (e.g. before the device-flow login) breaks otherwise.
>
> This skill documents **`ft` ≥ 0.18.0** (skill revision 2026-12-24, contract
> B2B 1.99.2 / admin 1.12.0). A
> globally-installed `ft` that's behind prints an `⚠ Update available` line on
> *stderr* (checked at most once a day); when you see it, tell the user to run
> `npm i -g @freeticket/cli@latest`. `npx …@latest` always runs the newest. The
> notice never appears with `--json`/`--raw`/`--csv`, in CI, or without a TTY;
> `FT_NO_UPDATE_CHECK=1` turns it off everywhere.
>
> **If the skill is the stale one** — `ft --help` lists a command this file does
> not, or a documented flag is rejected — trust the CLI, not this file, and
> update the installed copy:
>
> ```bash
> npx skills add AppFreeticket/agent-skills   # reinstalls from source
> ```
>
> Then say so, so the drift gets fixed upstream instead of silently repeating.

`ft login` uses the OAuth 2.0 Device Authorization Grant: it shows a short code
and a URL, opens your browser, and once you approve it stores the session in
`~/.freeticket/config.json`. Anyone with a FreeTicket account can log in — no
backend-issued API key required. The `--key ft_live_…` flag stays for headless
CI where a browser isn't available.

**Read-only.** When the user only wants you to look (reports, lists, audits), or
asks that nothing be changed, log in with
`npx @freeticket/cli@latest login --read-only`. The key then gets `403` on every
write, and `ft whoami` shows `scope: read`. If the command fails with "That key
can write", the user unticked "Solo lectura" in the browser: tell them, do not
retry without the flag. Never drop `--read-only` to get past a `403`: ask the
user instead.

### Authentication policy (agents: follow exactly)

When a command fails with `Not logged in` (or `Your session is invalid…`), the
**only** correct action is to start the device flow — the end user logs in
themselves through their own browser. There is **no backend-issued key per user**.

1. Run `npx @freeticket/cli@latest login` (no `--key`). It prints a short code +
   URL and opens the user's browser.
2. **Show the user the code and URL** from that output and ask them to approve
   in the browser. The command keeps polling and finishes on its own once they do.
3. After `✓ Account … saved`, retry the original command. Re-running `ft login`
   for an expired session replaces that same account (matched by email, or a
   lone legacy `default`); it does not leave a duplicate behind. The session persists in
   `~/.freeticket/config.json` (per machine, all projects) — log in once, reuse
   everywhere.

**Never** ask the user for an `ft_live_…` key, never invent one, and never tell
them to pass `--key`. The `--key` / `FT_API_KEY` path is **only** for headless CI
with no browser, and only when the user has already supplied a key themselves.
If `ft login` can't open a browser in your environment, print the code + URL and
tell the user to run `ft login` in their own terminal, then continue.

Config lives in `~/.freeticket/config.json` (mode `0600`). Precedence:
**flags > env (`FT_API_URL`/`FT_API_KEY`/`FT_WORKSPACE_ID`) > file > defaults**.
`FT_API_URL` defaults to `https://admin.appfreeticket.com` (without `/api/v1`).
`FT_API_KEY` is a **single** account (CI): when it is set, stored logins are
ignored and nothing fans out across them. It still honors a workspace pinned in
the file (`FT_WORKSPACE_ID` wins over it), and it rejects `--account` — unset it
to use stored accounts.

### Accounts and workspaces: by default, everything

One person can hold **several FreeTicket logins** (their own organization, an
agency, a client's account). Each `ft login` **adds an account** — named after
its email, or `ft login --account <name>` — and the others stay. Each account
can reach several workspaces (organizations). Login pins nothing.

**With nothing pinned, every command that lists reads ALL accounts and ALL
their workspaces**: `ft <resource> list` and the row-shaped reports (`by-event`,
`timeseries`, `inventory`, `financials`, `reconciliation`). Rows are tagged with
`workspaceId`/`workspaceName`, plus `account` when more than one is involved. A
workspace two accounts share is read once; `--limit` is split across all of
them; one that fails is named on stderr and the rest still print. `--cursor`
needs a single workspace (pin one, then paginate). `ft whoami` and
`ft workspace list` also show every account.

Narrow it when the user is talking about one of them:

| Scope | One command | Persisted | Undo |
|---|---|---|---|
| One account | `--account <name>` | `ft account use <name>` | `ft account clear` |
| One workspace | `--workspace <id>` | `ft workspace use <slug>` (also pins the account that reaches it) | `ft workspace clear` |

`ft account list` shows what is stored (`*` = pinned); `ft account remove <name>`
or `ft logout --account <name>` drops one, `ft logout --all` drops every one.

**Commands that are not lists need exactly one account** — `get`, `create`,
`update`, `delete`, actions (`publish`, `cancel`, `tickets checkin`),
`reports summary` (KPIs are not summed across tenants). With several accounts
stored and none pinned they fail with `Several accounts are stored (…)`: ask the
user which one (or take it from the `account` column of the list you just
read) and pass `--account <name>`. **Never guess the account on a mutation.**

## Commands

| Command | What it does | Min role |
|---|---|---|
| `ft signup --email <e> --name <n>` | Create an account (`--workspace-name` also creates the first workspace); the user verifies by email, then `ft login` | — |
| `ft login` | Add an account: browser login (device flow); `--account <name>` names it (default: its email); `--key <key>` for CI | VIEWER |
| `ft whoami` | User + workspaces of every account in scope | VIEWER |
| `ft account list\|use\|clear\|remove` | Stored accounts: list · pin one · back to all · remove | — |
| `ft workspace list\|use\|clear\|show` | Workspaces of every account · pin one (and its account) · back to all · show the pinned one | VIEWER |
| `ft workspace create --name <n> --slug <s>` | Create your own workspace; the caller becomes its ADMIN (plan quota applies; `409 ALREADY_HAS_ACCESS` if they are staff elsewhere) | — |
| `ft config` · `ft logout` | Show config (masked sessions) · remove the pinned/only account (`--account <name>`, `--all`) | — |
| `ft events list\|get\|create\|update\|delete\|publish` | Events + lifecycle (`list --q --status --with-total`) | VIEWER read / ADMIN write |
| `ft events cancel <id>` | Cancel the event and all its dates; **keeps** sales and tickets and refunds nothing (refunds are made in the FreeTicket dashboard). Asks first | ADMIN |
| `ft event-dates list\|create <eventId>` · `update\|delete <eventId> <dateId>` | Dates (sessions) of an event | ADMIN write |
| `ft ticket-types list\|get\|create\|update\|delete` | Ticket types (`--event-date-id`) | ADMIN write |
| `ft sales list\|get` | Sales; filters `--status` `--channel` `--event` `--event-date` `--reference` `--buyer` `--from` `--to` | STAFF |
| `ft sales create` | Create a sale/order — comps & programmatic (`--data <json>`). A comp is free for the attendee, **not for the organizer**: see [Before you write](#before-you-write) | ADMIN |
| `ft sales cancel <id>` | Cancel (`--data '{"acknowledge_open_payment":true}'` when the payment is still open). Not a refund: refunds are made in the FreeTicket dashboard | ADMIN |
| `ft sales tickets\|attempts <id>` | The individual tickets/attendees of a sale (`voidedAt` set = voided: it does not open the door) · its payment attempt history (declines, approvals, refunds: why it did not go through) | STAFF |
| `ft tickets access\|checkin\|resend <code>` | Door: read access status · admit (idempotent) · resend QR email | STAFF read / ADMIN resend |
| `ft tickets reassign <code>` | Move a sold ticket to another date and/or type (`--data '{"eventDateId":"…"}'`, optional `ticketTypeId`, `seatLabel`); charges/refunds no price difference | ADMIN |
| `ft plans list\|get\|create\|update\|delete` | Membership plans | ADMIN write |
| `ft plans subscribers <id>` | List a plan's subscribers/members | VIEWER |
| `ft subscriptions cancel <id>` | Cancel a subscription | ADMIN |
| `ft discounts list\|create\|update\|delete` | Discount codes / coupons (`--event` `--active`) | ADMIN |
| `ft webhooks list\|create\|update\|delete` | Webhook endpoints. **Deliveries are paused platform-wide**: they can be registered, but no event is sent; poll `ft sales list` (`update` edits url/events/active and keeps the signing secret) | ADMIN |
| `ft venues list\|get\|create\|update\|delete` | Venues | ADMIN write |
| `ft site get\|update` | The workspace's own site, on its own domain (`update --data` shows what changes and asks first; `config` is replaced whole). Not the FreeTicket page of the workspace | VIEWER read / ADMIN write |
| `ft staff list\|get\|create\|set-role\|delete` | Workspace staff (`list --workspace-ids <ids>` covers up to 25 workspaces in one call; `set-role --data '{"role":"…"}'`; `delete` revokes access to this workspace only, asks first) | ADMIN |
| `ft staff get-access <id>` | What the person can do now, plus the `revision` that `set-access` takes | ADMIN |
| `ft staff set-access <id>` | **Replaces** everything the person can do in the workspace: see [Before you write](#before-you-write) | ADMIN |
| `ft reports summary` | KPIs (`--period 7d\|30d\|90d\|1y`) | VIEWER |
| `ft reports by-event\|timeseries\|inventory` | Revenue/tickets by event · over time (`--interval`) · capacity/availability | VIEWER |
| `ft reports financials` | Per-function P&L: gross, platform fee, facial, payment fee, 4x1000, net to settle (`--event`, `--past`) | ADMIN |
| `ft settlements list\|get` | What FreeTicket pays the organizer: amount, status, event (`--event`, `--status`) | ADMIN |
| `ft settlements document <id>` | Signed download URL for the receipt PDF (5 min TTL); `--proof <fileName>` for a payment proof | ADMIN |
| `ft content-videos list` · `content-posts list\|create` · `content-lives list\|get\|playback-token` | Organization content; `content-posts create --data` publishes a post (`type` TEXT/IMAGE/ARTICLE; ARTICLE needs `title` + Markdown `body`) | ADMIN |
| `ft api-keys create\|list\|revoke` | Headless service credentials — plaintext shown once on `create` (`--scope read\|write`) | VIEWER |
| `ft reports reconciliation` | CFO: cross-check Mercado Pago ↔ sale ↔ Siigo invoice (`--from` `--to`, `--match`, `--provider`) | ADMIN |
| `ft reports export buyers\|attendees\|subscribers\|reconciliation` | Export to CSV (buyers/attendees take `--event` `--event-date` `--from` `--to` `--status`) | ADMIN |
| `ft raffles get <slug>` | Raffle or sign-up form definition of an enterprise landing: `kind` (`raffle`\|`form`), `status`, `fields` (choice fields carry `options`), `consents` | service key |
| `ft api <method> <path>` · `ft api --list [filter]` | **Any** operation of the B2B contract, including the many without a command above. The route is validated against the contract before sending; `-q name=value`, `-H 'Name: value'`, `-d <json\|@file>`; every write asks first (`--yes` in scripts). Prints the JSON body | depends on the operation |

Common flags on all: `--json` (raw output for `jq`), `--workspace <id>` (only
that workspace), `--account <name>` (only that stored account). Lists also take `--limit <n>` (1–100, default 20),
`--cursor <id>`, and **`--csv`** (any list → CSV on stdout). Writes take
**`--data <json>`** (inline JSON or `@file.json`). Destructive commands ask for
confirmation unless `--yes`: every `delete`, `events cancel`, `site update`,
`staff set-access`, `api-keys revoke`,
and `ft admin workspaces suspend|plan|delete`, `admin tokens revoke`,
`admin impersonate`.

**No command for it? Use `ft api`.** Find the operation with
`ft api --list <word>` (e.g. `ft api --list lineup`), then call it:
`ft api GET /events/<id>/artists`, `ft api POST /presale-windows -d @window.json`.
The path is the one under `/api/v1` in the contract; ids go in the path, filters
in `-q`. A route that is not in the contract is refused before anything is sent.
Prefer a dedicated command when one exists: it pages, tabulates and fans out
across workspaces; `ft api` makes exactly one request to one workspace.

**Confirmation and exit codes.** A refused confirmation exits **1**, and without
a TTY a destructive command fails immediately instead of prompting — so
`ft … delete && next-step` never runs `next-step` on an abort. In scripts pass
`--yes` deliberately, not as a habit.

### Before you write

Five writes do more than their name says. Tell the user before running them.

- **Site** (`ft site update`): `config` is a full replacement, so a field left out
  is removed or goes back to its default. Start from the current one:
  `ft site get --json > site.json`, edit, `ft site update --data @site.json`. The
  command prints every change, including what the body leaves out; show it to the
  user before passing `--yes`. Without a TTY and without `--yes` it exits 1 and
  saves nothing. `identity` (bio, socials) is partial. A site that is not active
  answers `404` and cannot be edited from here.
- **Staff access** (`ft staff set-access <id>`): whatever the body leaves out is
  **removed**. Read the current access with `ft staff get-access <id> --json`,
  send everything that must stay and add its `revision`: `409 ACCESS_CHANGED`
  means someone changed it in between and nothing was written, so read it again.
  `accessType: null` means no type describes that access, and sending any of them
  changes what the person can do: ask the user first. Leaving a field out can
  also give **more** access: without `validatorEventIds` they validate every
  event, and without `expiresAt` the access becomes permanent. Values in
  `references/commands.md`.
- **Complimentary tickets** (`ft sales create` with `"comp": true`): the attendee
  pays 0, but the organizer is charged a flat courtesy fee per ticket plus VAT,
  deducted from the settlement. The response has it in `serviceFee` and `iva`.
- **Price stages** (`priceStages` on a ticket type): the list replaces all the
  stages; `[]` means a fixed price and leaving the field out keeps them.
- **Seated events**: `ft sales create` needs the seat labels in `items[].seats`
  on numbered ticket types (`409 SEAT_NOT_AVAILABLE` = another sale has it and
  nothing was created), and the seat map zone, not `capacity`, decides how many
  tickets a type has.

**Money questions go to `reports financials`, not to arithmetic over `sales`.**
It returns the authoritative breakdown FreeTicket already computed (the same
numbers as the Liquidaciones dashboard). `settlements list` then says what was
actually paid out, and `settlements document <id>` prints a **signed URL that
expires in 5 minutes** for the receipt PDF (`--proof <fileName>` for a payment
proof). It prints the link, never the file: the API answers 302 to private
storage. Hand the user the URL.

### Superadmin (`ft admin …`) — cross-tenant, separate contract

Superadmin commands hit a **different contract** (`/api/admin`) with **different
auth**: a SUPER_ADMIN better-auth session, *not* an API key. Save it once with
`ft admin login` — it validates against `/api/admin/me` before storing. For CI,
mint a platform service token from that session with `ft admin tokens create`
instead of shipping the cookie around:

```bash
# copy the `better-auth.session_token` cookie from an authenticated admin browser session
ft admin login --session <better-auth.session_token>   # validates + stores (0600)
ft admin me                                            # confirm identity
```

`FT_ADMIN_SESSION` still works for CI/headless. Clear the stored session with
`ft admin logout`; inspect it masked with `ft admin config`.

| Command | Purpose |
|---|---|
| `ft admin login --session <token>` · `logout` · `config` | Save (validated) · clear · show masked admin session |
| `ft admin me` | Current superadmin identity |
| `ft admin workspaces list\|get\|create\|update\|suspend\|restore` | Tenants (`--status`, `--q`); `update --data` takes `webTemplate` / `customDomain`; `suspend` confirms unless `--yes` |
| `ft admin workspaces plan <id>` | Assisted plan assignment: `--data '{"planSlug":"spark\|star\|icon\|legend"}'`. Cancels a linked Stripe subscription first; aborts with 409 if that fails |
| `ft admin workspaces plan-show <id>` | Current plan and subscription (`stripeLinked: true` = `plan` will cancel that Stripe subscription) |
| `ft admin workspaces delete <id>` | Soft delete (keeps sales/buyers/tickets): suspend first; `409` if it has a CONFIRMED sale. Does not cancel Stripe. Asks first |
| `ft admin users list\|get\|update <id>` | Global users (`--q`, `--role`, `--workspace`) |
| `ft admin plans list\|get\|create\|update` | Platform plans |
| `ft admin feature-flags list` · `set <key> --data '{"scope":"…","enabled":true}'` | Feature flags |
| `ft admin audit-log list` | Audit log (`--actor`, `--action`, `--from`, `--to`) |
| `ft admin impersonate --data '{"targetUserId":"…"}'` · `impersonate-stop` | Impersonation |
| `ft admin tokens list\|create\|revoke` | Platform service tokens (PAT) for headless `ft admin` — plaintext shown once |

Admin lists also take `--csv`. Writes take `--data <json>`.

## Output rules (for automation)

- **`--json`** prints raw JSON to *stdout*. Always use it when parsing. On
  **lists it's the data array only** — for pagination from stdout, use `--raw`,
  which emits the `{ data, page }` envelope (`page.nextCursor`/`hasMore`).
- **Cursor pagination:** lists return `page.nextCursor`; the `--cursor <id>` hint
  is printed to *stderr*, so `--json` stays clean on *stdout*. `--all`
  auto-paginates every page.
- **Empty `--csv`** still emits the header row for curated lists, so a
  zero-result export keeps its schema.
- **Errors:** shape `{ error: { code, message, details } }`; exit code `1`.
  `401`=invalid/expired session, `403`=insufficient role, `404`=outside workspace,
  `409`=conflicts with current state (the `code` says which, e.g.
  `ITEM_ALREADY_CHECKED_IN`), `422`=validation (the `details[]` say which field),
  `429`=rate limited (wait, then retry).
- **Writes:** pass the body with `--data` (inline JSON or `@file.json`). On
  validation errors the CLI prints each offending `path: message`.
- **Money:** integer in the resource currency (`currency`, usually `COP`).
- **Dates:** ISO 8601 UTC.

## Recipes

```bash
# last-month KPIs as JSON
ft reports summary --period 30d --json

# confirmed sales, count and iterate pages
ft sales list --status CONFIRMED --json --limit 100

# export buyers from another workspace
ft reports export buyers --workspace <orgId> --json > buyers.json

# CFO: this month's mismatches (payments without invoice, amounts that don't add up, etc.)
ft reports reconciliation --from 2026-06-01 --to 2026-06-30 --json \
  | jq '[.[] | select(.match_status != "OK")]'

# full reconciliation to CSV for accounting
ft reports export reconciliation --from 2026-06-01 --to 2026-06-30 > reconciliation.csv

# any list to CSV (spreadsheets, accounting, backups)
ft sales list --status CONFIRMED --csv > sales.csv
ft events list --csv > events.csv

# create an event from a file and publish it
ft events create --data @event.json --json | jq -r '.id' | xargs ft events publish

# edit a ticket-type price (partial PATCH)
ft ticket-types update tt_123 --data '{"price": 50000}'

# the individual tickets of a sale
ft sales tickets sale_123 --json | jq -r '.[].id'

# why didn't this sale go through? (declines, approvals, refunds)
ft sales attempts sale_123 --json

# postponement: move a sold ticket to the new date (same type name resolved there)
ft tickets reassign TC-ABC123 --data '{"eventDateId":"date_456"}'

# call off an event: every date goes CANCELLED; sales and tickets stay, no refunds
ft events cancel evt_123 --yes

# invite staff (name and email only), then assign a role
ft staff create --data '{"name":"Ana","email":"ana@org.com"}' --json
ft staff set-role usr_123 --data '{"role":"STAFF"}'

# only these sections, until a date (replaces ALL the access they had: read it first)
ft staff get-access usr_123 --json
ft staff set-access usr_123 --data '{"accessType":"personalizado","sections":["eventos","ventas"],"expiresAt":"2027-01-31","revision":"<from get-access>"}'

# price stages before the final price (replaces every stage)
ft ticket-types update tt_123 --data '{"price":80000,"priceStages":[{"name":"Primera etapa","price":50000,"quantity":100},{"name":"Preventa","price":65000,"endsAt":"2027-02-01T05:00:00Z"}]}'

# edit the workspace's own site: shows the changes, then asks
ft site get --json > site.json
ft site update --data @site.json

# door access control: check status, then admit (idempotent)
ft tickets access TC-ABC123 --json
ft tickets checkin TC-ABC123        # retrying never double-admits
ft tickets resend TC-ABC123         # resends the confirmation email with the QR

# create a comp (courtesy) sale and list its tickets (the organizer pays a fee)
ft sales create --data '{"buyer":{"name":"Ana","email":"ana@org.com"},"items":[{"ticketTypeId":"tt_1","quantity":2}],"comp":true}' --json
ft sales tickets sale_123 --json

# 20% discount code, then list the active ones
ft discounts create --data '{"code":"VERANO","type":"PERCENT","value":20}'
ft discounts list --active true --json

# only for one event, once per person
ft discounts create --data '{"code":"VIP20","type":"PERCENT","value":20,"eventIds":["evt_123"],"maxUsesPerCustomer":1}'

# register a signed webhook (deliveries are paused for now; save the signingSecret it returns — shown only once)
ft webhooks create --data '{"url":"https://my-app.com/hooks/ft","events":["sale.confirmed"]}' --json

# a plan's subscribers, and cancel a subscription
ft plans subscribers plan_123 --json
ft subscriptions cancel sub_123

# revenue by event and a monthly time series
# (these two take UTC instants with Z; a bare date is a 400)
ft reports by-event --from 2026-06-01T05:00:00Z --to 2026-07-01T05:00:00Z --json
ft reports timeseries --interval month --from 2026-01-01T05:00:00Z --json
ft reports inventory --group-by ticketType --json

# export attendees (one row per ticket) of an event to CSV
ft reports export attendees --event evt_123 > attendees.csv

# superadmin: suspend a tenant (asks for confirmation; --yes for scripts)
ft admin workspaces suspend ws_123 --yes
```

> **`ft sales create` is not idempotent.** A blind retry after a network timeout
> creates a **second real sale or comp**. Before retrying, check whether the
> first one landed: `ft sales list --buyer <email> --from <today>`. For scripts
> that retry, the API accepts a key the command does not send:
> `ft api POST /sales -H 'Idempotency-Key: <unique>' -d @sale.json --yes`
> returns the first sale instead of issuing another.

## Delegating to agents

This skill is the *hands*; the umbrella's agents are the *head*. When a request is
bigger than one command, route it — don't improvise the whole chain inline.

The quoted examples below are **in Spanish on purpose**: they are the words a
FreeTicket user actually types. Everything else in this file is English.

- **Multi-step business goals** ("lanzá el evento de junio con sus fechas y tipos
  de ticket", "auditá y corregí precios") → hand the plan to **`ai-architect`**.
  It decides the order and which `ft` writes to run, then drives them.
- **A command is missing / returns `404` for an endpoint that should exist** →
  the contract is behind. Stop and hand off to **`contract-sync`**: it re-syncs
  the OpenAPI spec from `free-admin` and regenerates the client. **Never** hand-edit
  the generated SDK or invent a flag for an endpoint that isn't in the contract.
- **Read-then-judge tasks** ("¿qué eventos conviene despublicar?", "revisá la
  conciliación") → pull the data with `ft … --json`/`--csv`, then pass it to
  **`freeticket-eventos`** (audit/recommend). This skill fetches; that one reasons.
- **Publishing/release hygiene of the CLI itself** → **`oss-maintainer`**.

Rule of thumb: this skill runs *one well-scoped `ft` action* at a time. Sequencing,
judgment, and contract changes belong to the agents above — delegate so each piece
does what it's best at.

`match_status`: `OK` · `MISSING_INVOICE` (payment without invoice) · `MISSING_CUFE`
(invoice without DIAN stamp) · `AMOUNT_MISMATCH` (MP amount ≠ sale) · `MISSING_PAYMENT`.

## Feedback & suggestions

When the user wants something the CLI doesn't do, finds a command clunky, or has
an improvement idea — **capture it, don't let it drop**. There is no feedback API
(and we don't invent one); the channel is a **GitHub issue** on the right repo,
filed with `gh`.

Classify first, then file where it belongs:

| The feedback is about… | Repo | Label |
|---|---|---|
| A command that exists but is awkward/buggy, or a CLI UX idea | `AppFreeticket/freeticket-cli` | `feedback` |
| A capability that needs a **new endpoint** (not in the contract yet) | `AppFreeticket/free-admin` | `contract`, `feedback` |
| Skill wording, a missing recipe, wrong/unclear docs | `AppFreeticket/agent-skills` | `feedback` |

```bash
gh issue create --repo AppFreeticket/freeticket-cli \
  --title "<short summary>" --label feedback \
  --body "**Context:** what the user was doing
**Wish / friction:** <the user's own words — don't paraphrase the signal away>
**Why it matters:** <impact>

Reported via the freeticket-cli skill."
```

Then **give the user the issue URL** so they can track it.

- **Vague or strategic feedback** ("esto debería ser más rápido", "me gustaría
  poder…") → don't file raw. Hand it to **`ai-architect`** first; it owns the
  roadmap and turns it into a concrete, well-placed backlog item (and knows
  whether it's a CLI, contract, or skill change).
- **`gh` missing or not authed** → draft the title + body anyway and give the
  user the ready-to-paste text plus the repo's new-issue URL.

Always preserve the user's wording in the issue — that's the signal worth keeping.

Full command table, errors and pagination: see `references/commands.md`.
To audit this data and recommend improvements, combine with the
`freeticket-eventos` skill.
