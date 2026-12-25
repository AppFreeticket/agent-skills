# Tool inventory — `@freeticket/mcp` v0.26.0

252 tools (public 6 · B2B 175 · buyer 20 · buyer community 17 · superadmin 34).
Contracts: B2B `1.99.2` · superadmin `1.12.0` · public `0.13.1`. `?` marks an optional argument.
**▣** = renders through the MCP Apps view (table or KPI tiles in the host).
**⚠** = `destructiveHint`: confirm with the human and quote what will be
affected before calling.

Generated from the server's tool registry (name, arguments, first sentence of
the description); the full description is what the host shows the model.

Every B2B list also accepts `workspace` (`"all"` or an array of ids) to
aggregate across workspaces; rows come back tagged with `workspaceId` /
`workspaceName`. Lists page with `limit` (1–100, default 20) and `cursor`.

---

## Public B2C — `/api/public` (no credentials, always available)

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `public_events_list` | `q? city? from? to? page? pageSize? sort?` | Public catalogue of published events (GET /public/events). |
| `public_events_get` | `slug` | Public detail of one event by slug (GET /public/events/{slug}). |
| `public_events_availability` | `slug` | Live stock per date and ticket type (GET /public/events/{slug}/availability). |
| `public_orders_create` | `buyerEmail buyerName buyerPhone? items` | Creates a B2C order and returns the Mercado Pago payment link (POST /public/orders). |
| `public_orders_get` | `id` | Status of a B2C order — pending \| paid \| expired \| cancelled — plus the tickets once paid (GET /public/orders/{id}). `ticketCode` is always null: the QR reaches the buyer by email. |
| `public_tickets_resend` | `code email?` | Resends a ticket QR and email to the buyer address (POST /public/tickets/{code}/resend). |

## B2B `/api/v1` — needs an API key or an `ft login` session

### `api_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `api_keys_list` | `limit? cursor?` | The user's service API keys — to audit which credentials exist and when they were used (GET /api-keys). |

### `artists_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `artists_search` | `q limit? cursor?` | Searches artist workspaces registered on FreeTicket by name — public brand data only (GET /artists). |

### `content_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `content_videos` | `limit? cursor?` | Published, READY videos of the organization (GET /content/videos). |
| ▣ `content_posts` | `limit? cursor?` | Community feed of the organization (GET /content/posts). |
| ▣ `content_lives` | `limit? cursor?` | Live streams of the organization, with their status (GET /content/lives). |
| `content_live_get` | `id` | Status of one specific live stream (GET /content/lives/{id}). |
| ▣ `content_channels_list` | — | Lists the active community channels in display order (GET /content/channels). |
| ▣ `content_moderation_queue` | `page?` | Reported community comments, most reported first, including auto-hidden and deleted ones with open reports (GET /content/moderation/queue). |
| ▣ `content_moderation_bans` | — | Members banned from the community, the latest 200, newest first (GET /content/moderation/bans). |
| ▣ `content_member_posts_list` | `status? page?` | Member posts awaiting review (`PENDING_REVIEW`, default: oldest first, 30 per page) |
| ▣ `content_meetups_list` | — | Community meetups, the latest 100 by start date, any status, with confirmed and pending-request counts (GET /content/meetups). |
| `content_meetups_get` | `id` | Detail of a community meetup with confirmed attendees (with check-in) |
| ▣ `content_series_list` | `limit? cursor?` | Video series of the workspace's Content screen, published and drafts, newest first, with their video count (GET /content/series). |
| `content_lives_chat` | `id` | Chat history of a live stream that is on air or already ended, oldest to newest; `truncated: true` when the oldest messages were cut (GET /content/lives/{id}/chat). |
| `content_playback_token` | `kind id` | Signed token to play a video (1 h) |
| `content_posts_create` | `type? content? imageUrl? title? subtitle? slug? body? locked? eventId? publishedAt?` | Publishes a community post (POST /content/posts). |
| ⚠ `content_posts_update` | `id type? content? imageUrl? locked? eventId? channelId? publishedAt? title? subtitle? body? slug?` | Updates a community post or article; absent fields are left untouched and `null` clears a nullable one (PATCH /content/posts/{id}). |
| ⚠ `content_posts_delete` | `id` | Soft-deletes a community post (organization post, article or member post): unpins it, redacts the notifications that pointed to it and removes it from the feed at once (DELETE /content/posts/{id}). |
| `content_posts_pin` | `id pinned` | Pins or unpins a community post (PUT /content/posts/{id}/pin). |
| ⚠ `content_comments_delete` | `id` | Soft-deletes a community comment and, if it is top-level, all its live replies (DELETE /content/comments/{id}). |
| `content_channels_create` | `kind name description? city? whoCanPost? requiresApproval?` | Creates a CITY or CUSTOM community channel, appended at the end (POST /content/channels). |
| ⚠ `content_channels_update` | `id name? description? city? whoCanPost? requiresApproval?` | Updates a community channel; absent fields are left untouched and `null` clears `description`/`city` (PATCH /content/channels/{id}). |
| `content_channels_reorder` | `orderedIds` | Reorders the community channels (PUT /content/channels/order). |
| ⚠ `content_channels_archive` | `id` | Archives a community channel: its tab disappears and staff can no longer post to it; its posts stay visible under All (POST /content/channels/{id}/archive). |
| `content_comments_hide` | `id` | Hides a community comment and resolves its open reports as HIDDEN (POST /content/moderation/comments/{id}/hide). |
| `content_comments_unhide` | `id` | Shows a hidden community comment again, marks it as cleared (no more auto-hide) |
| `content_comments_ignore_reports` | `id` | Dismisses the open reports of a community comment, leaving it as it is and out of the queue; it will no longer be auto-hidden (POST /content/moderation/comments/{id}/ignore-reports). |
| `content_member_posts_approve` | `id expectedUpdatedAt` | Approves a pending member post: it is published at the top of the feed and its author and mentioned members are notified (POST /content/moderation/member-posts/{id}/approve). |
| ⚠ `content_member_posts_reject` | `id reason?` | Rejects a pending member post: it never gets published, the author is notified in their inbox and the image is purged (POST /content/moderation/member-posts/{id}/reject). |
| ⚠ `content_member_posts_remove` | `id reason?` | Removes a published member post: soft-deleted, the author is notified in their inbox and the image is purged (POST /content/moderation/member-posts/{id}/remove). |
| ⚠ `content_members_ban` | `id commentId reason? hideAllComments?` | Bans a member from the community: they can no longer post, comment or RSVP; their RSVPs to upcoming meetups are cancelled, the comment (or all of them with `hideAllComments`) |
| `content_members_unban` | `id` | Lifts a member's community ban, leaving an audit entry (DELETE /content/members/{id}/ban). |
| `content_meetups_create` | `title format startsAt description? endsAt? city? locationName? locationDetail? onlineUrl? capacity? requiresApproval?` | Creates a community meetup as DRAFT (POST /content/meetups); publish it with `content_meetups_publish`. |
| ⚠ `content_meetups_update` | `id title? format? startsAt? description? endsAt? city? locationName? locationDetail? onlineUrl? capacity? requiresApproval?` | Updates a community meetup; absent fields keep their value and an empty string clears an optional text (PATCH /content/meetups/{id}). |
| `content_meetups_publish` | `id` | Publishes a draft meetup: it becomes visible to members and a notification (inbox and email) |
| ⚠ `content_meetups_cancel` | `id` | Cancels a meetup (draft or published); CANCELLED is terminal — it cannot be edited or published again. |
| `content_meetups_rsvp_review` | `id rsvpId decision` | Approves or rejects an RSVP request of a meetup with `requiresApproval`; the member gets an email with the decision (PATCH /content/meetups/{id}/rsvps/{rsvpId}). |
| `content_meetups_attendance` | `id rsvpId attended` | Marks or unmarks a confirmed (GOING) |
| ⚠ `content_videos_update` | `id title? description? memberOnly?` | Edits an on-demand video (draft or published); only the fields sent are written, at least one (PATCH /content/videos/{id}). |
| ⚠ `content_videos_set_published` | `id published` | Publishes or unpublishes an on-demand video; publishing puts it in the community feed as a VIDEO post and notifies members (once, even if republished), unpublishing removes it from the feed (PUT… |
| ⚠ `content_videos_set_series` | `id seriesId` | Moves a video into a series, or out of it with `seriesId: null`; does not change whether it is published (PUT /content/videos/{id}/series). |
| ⚠ `content_videos_delete` | `id` | Deletes an on-demand video and its asset in Mux: the encoded file is gone (no restore through the API or the dashboard) |
| `content_series_create` | `title description? coverImageUrl? memberOnly?` | Creates a video series, born unpublished and empty (POST /content/series). |
| ⚠ `content_series_update` | `id title? description? coverImageUrl? memberOnly?` | Edits a video series; only the fields sent are written, at least one (PATCH /content/series/{id}). |
| ⚠ `content_series_set_published` | `id published` | Publishes or unpublishes a video series; its videos keep their own published state. |
| ⚠ `content_series_delete` | `id` | Deletes a video series (soft delete, no restore through the API). |
| `content_lives_create` | `title eventDateId? memberOnly? scheduledAt? replayEnabled?` | Creates a live stream in Mux and returns the RTMPS server (`rtmpUrl`) |
| ⚠ `content_lives_update` | `id scheduledAt? memberOnly? replayEnabled?` | Changes a live stream's scheduled time, members-only flag and/or replay; absent fields keep their value. |
| ⚠ `content_lives_reset_key` | `id` | Rotates a live stream's stream key in Mux and returns the new one with the RTMPS server (POST /content/lives/{id}/reset-key). |
| ⚠ `content_lives_delete` | `id` | Deletes a live stream in Mux (its stream key stops working and an encoder on air is cut off) |

### `courtesy_*`

| Tool | Arguments | Notes |
|---|---|---|
| `courtesy_requests_create` | `fullName email companion?` | Registers a courtesy-invitation request from an enterprise landing (POST /courtesy-requests); it belongs to the key's organization. |

### `discounts_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `discounts_list` | `event? active? limit? cursor? workspace?` | Lists discount coupons buyers can enter at checkout, with code, type (PERCENT or FIXED), value, uses and validity window (GET /discounts). |
| `discounts_create` | `code type value eventId? eventIds? eventDateIds? ticketTypeIds? maxUsesPerCustomer? untilEventStart? maxUses? startsAt? endsAt?` | Creates a coupon/discount (POST /discounts), for the whole workspace or limited to events, dates or ticket types. |
| ⚠ `discounts_update` | `id active? value? maxUses? maxUsesPerCustomer? untilEventStart? startsAt? endsAt?` | Updates a coupon/discount (PATCH /discounts/{id}). |
| ⚠ `discounts_delete` | `id` | Deletes a coupon/discount (DELETE /discounts/{id}). |

### `event_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `event_dates_list` | `eventId` | Dates of an event (GET /events/{id}/dates). |
| ▣ `event_artist_invitations_list` | `eventId` | Pending and expired invitations sent to artists without an account for an event, newest first (GET /events/{id}/artist-invitations). |
| `event_dates_access_close_status` | `id` | Live entry count and access-close status of an event date (GET /event-dates/{id}/access-close): `live.issued`, `live.checkins` (what a signature would freeze right now) |
| `event_dates_courtesy_seats` | `id` | Seats of a numbered (seats.io) |
| `event_dates_create` | `eventId startsAt timezone? label? endsAt? doorsOpenAt? venueId? streamType? maxPerCustomer?` | Adds a date to an event (POST /events/{id}/dates). |
| ⚠ `event_dates_update` | `eventId dateId startsAt? endsAt? doorsOpenAt? timezone? label? venueId? streamType? status? maxPerCustomer?` | Updates one date of an event; absent fields are left untouched (PATCH /events/{id}/dates/{dateId}). |
| ⚠ `event_dates_delete` | `eventId dateId` | Deletes a date from an event (DELETE /events/{id}/dates/{dateId}). |
| ⚠ `event_artist_invitations_cancel` | `eventId invitationId` | Cancels a pending or expired artist invitation; its link stops working (DELETE /events/{id}/artist-invitations/{invitationId}). |
| `event_artist_invitations_resend` | `eventId invitationId` | Resends an artist invitation email and renews its expiry to 14 days, same link (POST /events/{id}/artist-invitations/{invitationId}/resend). |
| ⚠ `event_dates_access_close_sign` | `id confirm` | Signs the access-close record of an event date (POST /event-dates/{id}/access-close): freezes its check-in count as the official record, signed by the key owner, and emails the record to the workspace. |

### `events_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `events_list` | `limit? cursor? q? status? withTotal? verbose? workspace?` | Lists the organizer's events with their status, venue and next date (GET /events). |
| `events_get` | `id` | Detail of one event (GET /events/{id}). |
| ▣ `events_viewers_list` | `eventId` | People with read-only access to one event's statistics (they see only its stats, nothing else of the workspace), newest first (GET /events/{id}/viewers). |
| ▣ `events_validators_list` | `eventId` | Door staff who can validate tickets for one event: the ones assigned to it plus those with no events assigned (`allEvents: true`), inactive ones included (GET /events/{id}/validators). |
| `events_create` | `name slug description? venueId? dates` | Creates an event with its dates (POST /events). |
| ⚠ `events_update` | `id name? slug? description? venueId? coverImageUrl? squareImageUrl? storyImageUrl? pulepCode? listedOnPortal? genre? subgenre? genreOther? audience?` | Updates fields of an event; absent fields are left untouched (PATCH /events/{id}). |
| `events_publish` | `id` | Publishes a DRAFT event and its dates now: its public page goes live and tickets go on sale (POST /events/{id}/publish). |
| ⚠ `events_delete` | `id` | Deletes an event (DELETE /events/{id}). |
| ⚠ `events_cancel` | `id` | Cancels an event and ALL its dates, keeping the record, its sales and tickets (POST /events/{id}/cancel). |
| `events_schedule` | `id publishAt? saleStartsAt?` | Schedules a DRAFT event (POST /events/{id}/schedule). |
| ⚠ `events_unschedule` | `id` | Clears the pending scheduled publication of an event (`publishAt` → null) |
| ⚠ `events_artists_set` | `id artistIds inviteEmails?` | Replaces the event lineup with `artistIds`, in that order (PUT /events/{id}/artists). |
| ⚠ `events_artists_delete` | `eventId organizationId` | Unlinks one artist from the event lineup (DELETE /events/{id}/artists/{organizationId}). |
| `events_viewers_add` | `eventId email` | Grants a person read-only access to one event's statistics and emails them the link (POST /events/{id}/viewers). |
| ⚠ `events_viewers_delete` | `eventId viewerId` | Revokes one person's read-only access to an event's statistics (DELETE /events/{id}/viewers/{viewerId}); their account is kept. |
| `events_validators_add` | `eventId name email` | Assigns door staff to validate tickets for one event (POST /events/{id}/validators). |

### `master_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `master_qrs_list` | — | Master box-office QR codes of the workspace, newest first, with scan counters (GET /master-qrs). |
| `master_qrs_create` | `label mode eventId? ticketTypeId?` | Creates a master box-office QR code (POST /master-qrs). |
| ⚠ `master_qrs_update` | `id label? mode? eventId? ticketTypeId?` | Edits a master QR: `label` and `mode` alone, or the target (`eventId` + `ticketTypeId`) |
| `master_qrs_set_active` | `id active` | Activates or pauses a master QR; while inactive, scanning it answers 404 (PUT /master-qrs/{id}/active). |
| ⚠ `master_qrs_delete` | `id` | Deletes a master QR: the printed code stops working for good (soft delete, scan history kept, no restore through the API) |

### `merch_*`

| Tool | Arguments | Notes |
|---|---|---|
| `merch_catalog` | — | Merch store catalog of the key's brand (GET /merch/catalog): store settings, shipping fees by zone, published products with active variants and live `stock`, and pickup points. |
| `merch_orders_lookup` | `code` | Status of one of the session buyer's merch orders by its public code, e.g. |
| ▣ `merch_products_list` | — | Every non-deleted product of the workspace's merch store, DRAFT and PUBLISHED, with its variants (active or not) |
| `merch_products_create` | `name description? slug? maxPerOrder maxPerCustomer? membersOnly? sortOrder? options? variants imageUrls?` | Creates a merch product with its options and the FULL variant matrix in one transaction, always as DRAFT — publish it with `merch_products_set_status` (POST /merch/products). |
| ⚠ `merch_products_set_status` | `id status` | Publishes (PUBLISHED) |
| ⚠ `merch_products_set_images` | `id imageUrls` | Replaces the ordered photos of a merch product; the first is the cover, max 10, no repeats (PUT /merch/products/{id}/images). |

### `organization_*`

| Tool | Arguments | Notes |
|---|---|---|
| `organization_profile_get` | — | Profile of the workspace: artist/venue/organizer data, brand photo and cover (from the umbrella organization), contact and social links (GET /organization/profile). |
| ⚠ `organization_update` | `name? logoUrl? coverUrl?` | Updates the umbrella organization's public identity: name, profile photo and cover; absent fields keep their value, `null` clears an image (PATCH /organization). |
| ⚠ `organization_analytics_update` | `ga4MeasurementId` | Sets the brand's own GA4 Measurement ID, added to the checkout of its events next to FreeTicket's; `null` disconnects it (PATCH /organization/analytics). |
| ⚠ `organization_profile_update` | `artist? visual? contact? social?` | Updates the workspace profile by optional sections: `artist`, `visual` (brand photo/cover, on the umbrella organization), `contact` and `social` (PATCH /organization/profile). |

### `plans_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `plans_list` | `limit? cursor? workspace?` | Lists the fan membership plans an organizer sells, with price, currency, billing cycle (MONTHLY, QUARTERLY, SEMIANNUAL, ANNUAL, LIFETIME), benefits and whether each is active (GET /membership-plans). |
| `plans_get` | `id` | Detail of a membership plan (GET /membership-plans/{id}). |
| `plans_subscribers` | `id status? limit? cursor?` | Subscribers/members of a plan (GET /membership-plans/{id}/subscribers). |
| ⚠ `plans_delete` | `id` | Deletes a membership plan (DELETE /membership-plans/{id}). |

### `presale_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `presale_windows_list` | `ticketTypeId` | Presale windows of a ticket type — which membership plan can buy it early, between which instants and with what cap (GET /ticket-types/{id}/presale-windows). |
| `presale_windows_create` | `ticketTypeId planId presaleStartsAt presaleEndsAt presaleCapacity? isActive?` | Opens a member presale on a ticket type: active members of `planId` can buy it between `presaleStartsAt` and `presaleEndsAt` (POST /ticket-types/{id}/presale-windows). |
| ⚠ `presale_windows_update` | `id planId? presaleStartsAt? presaleEndsAt? presaleCapacity? isActive?` | Updates a presale window; absent fields are left untouched (PATCH /presale-windows/{id}). |
| ⚠ `presale_windows_delete` | `id` | Permanently deletes a presale window; members lose that presale access immediately (DELETE /presale-windows/{id}). |

### `products_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `products_list` | — | Digital products and courses of the workspace (downloadables and courses, not the merch store), newest first, with CONFIRMED sales count and revenue (GET /products). |
| `products_get` | `id` | Detail of a digital product or course: product data, CONFIRMED sales totals and, for courses, modules and lessons in order with their ids (GET /products/{id}). |
| ⚠ `products_delete` | `id` | Deletes a digital product or course: it disappears from the dashboard, the API and the public pages (soft delete, no restore endpoint) |

### `raffles_*`

| Tool | Arguments | Notes |
|---|---|---|
| `raffles_get` | `slug` | Form definition of a raffle or sign-up form of the key's organization (GET /raffles/{slug}), as an enterprise landing renders it: `kind` (`raffle` draws a winner, `form` only collects responses), `status` (`open` or… |

### `reconciliation`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `reconciliation` | `date_from date_to match_status? provider? event? eventDate? page? page_size? workspace?` | Financial reconciliation for the CFO: crosses every sale with its Mercado Pago transaction and its Siigo invoice, flagging mismatches (GET /reports/reconciliation). |

### `reports_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `reports_summary` | `period? workspace?` | KPIs of one workspace (GET /reports/summary). |
| ▣ `reports_by_event` | `from? to? status? workspace?` | Sales report with one row per event: revenue, tickets sold and remaining availability (GET /reports/by-event). `from`/`to` are UTC instants with `Z`. |
| ▣ `reports_timeseries` | `interval from? to? event? workspace?` | Revenue/tickets time series, in UTC buckets (GET /reports/timeseries). `from`/`to` are UTC instants with `Z`. |
| ▣ `reports_inventory` | `eventId? eventDateId? from? to? includeDrafts? groupBy? workspace?` | Capacity, sold, reserved and available per event·date·type (GET /reports/inventory). |
| ▣ `reports_financials` | `event? past? workspace?` | Financial statement per date: gross, platform fee, face value, gateway commission, the 4x1000 tax and the net to settle, plus the status of the associated settlement (GET /reports/financials). |
| `reports_export_buyers` | `event? eventDate? from? to? status? verbose?` | Buyer export — one row per sale (GET /reports/exports/buyers). |
| `reports_export_attendees` | `event? eventDate? from? to? status? verbose?` | Attendee export — one row per ticket (GET /reports/exports/attendees). `ticketKind` is `paid` or `courtesy`; voided tickets are left out. |
| `reports_export_subscribers` | — | Subscribers export (GET /reports/exports/subscribers). |
| `reports_export_reconciliation` | `date_from date_to match_status? provider? event? eventDate?` | Reconciliation export for accounting (GET /reports/exports/reconciliation). |
| ▣ `reports_live_attendance` | `scope?` | Event dates happening right now, with check-in progress: `issued` (paid plus courtesies), `validated` and `validatedPct` (0-100), sorted by `sold` (GET /reports/live-attendance). |

### `sales_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `sales_list` | `status? channel? event? eventDate? reference? buyer? from? to? limit? cursor? verbose? workspace?` | Lists ticket sales (orders), newest first, with buyer, total, status and channel (GET /sales). |
| `sales_get` | `id` | Detail of one sale (GET /sales/{id}). |
| `sales_tickets` | `id verbose?` | Individual tickets and attendees of a sale (GET /sales/{id}/tickets). `voidedAt` set = voided: it does not open the door. |
| `sales_attempts` | `id verbose?` | Payment attempt history of a sale, newest first — approved, declined or refunded at the gateway (GET /sales/{id}/attempts). |
| ▣ `sales_payment_intents` | `event eventDate? onlyAbandoned? limit? cursor?` | Purchase intents of ONE event — the checkout funnel folded into one journey per visitor, with `stage` and `outcome` (`NO_SALE`, `REJECTED` with `reason`, or the sale status) |
| `sales_create` | `buyer items channel comp notes?` | Issues tickets to a buyer without going through checkout (POST /sales): `comp: true` gives complimentary tickets: the attendee pays 0, the organizer is charged a courtesy fee plus VAT. `comp: false` records a sale paid outside FreeTicket. `items[].seats` takes the seat labels on numbered ticket types. |
| ⚠ `sales_cancel` | `id acknowledge_open_payment?` | Cancels a sale (POST /sales/{id}/cancel). |
| ⚠ `sales_abandon` | `id` | Marks a PENDING sale whose payment never started as ABANDONED (terminal) |
| ⚠ `sales_transfer` | `saleId itemId email` | Transfers ONE ticket of a sale to another person (POST /sales/{id}/items/{itemId}/transfer). |
| ⚠ `sales_recipient_update` | `saleId name email` | Corrects the recipient of a dashboard-issued courtesy sale and resends its tickets by email (PATCH /sales/{id}/recipient). |

### `settlements_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `settlements_list` | `event? kind? status? limit? cursor?` | Workspace settlements — what FreeTicket pays the organizer, with amount, status, `kind` and event or date (EVENT) |
| `settlements_get` | `id` | Detail of one settlement (GET /settlements/{id}). |
| `settlements_document` | `id` | Download link for a settlement PDF (GET /settlements/{id}/document). |
| `settlements_proof` | `id fileName` | Download link for a settlement payment proof (GET /settlements/{id}/proofs/{fileName}). |

### `site_*`

| Tool | Arguments | Notes |
|---|---|---|
| `site_get` | — | Configuration of the workspace's OWN headless site, on its own domain: `domain`, which modules it shows, hero, SEO and FAQ (`config`, always complete) and the public `identity` (GET /site). |
| ⚠ `site_put` | `config? identity? confirmToken?` | Edits that site (PUT /site) in two steps: the first call saves nothing and returns `changes` and a `confirmToken`; repeat the same body with the token to save. `config` is a full replacement. |

### `staff_*`

| Tool | Arguments | Notes |
|---|---|---|
| `staff_get` | `id` | Detail of one staff member (GET /staff/{id}). |
| ▣ `staff_list` | `limit? cursor? workspace?` | Staff of every workspace the session reaches (GET /staff). |
| `staff_create` | `name email` | Invites a staff member (POST /staff). |
| ⚠ `staff_update_role` | `id role` | Changes the role of a staff member in this workspace, which sets what they can do: ADMIN manages everything (sales, refunds, staff), STAFF validates tickets at the door, VIEWER only reads, MERCH_MANAGER… |
| ⚠ `staff_delete` | `id` | Revokes a staff member's access to THIS workspace; if it is their home workspace, also ends their live sessions. |
| `staff_resend_invite` | `id` | Emails a staff member their invitation link again, the same persistent link (POST /staff/{id}/resend-invite); the link itself is never returned. |
| `staff_access_get` | `id` | What a staff member can do in the active workspace now, with the `revision` that `staff_access_set` takes (GET /staff/{id}/access). |
| ⚠ `staff_access_set` | `id accessType sections? validatorEventIds? viewerEventIds? expiresAt? revision?` | REPLACES what a staff member can do in the active workspace (PUT /staff/{id}/access): whatever the body leaves out is removed. Read it first with `staff_access_get`. |

### `subscriptions_*`

| Tool | Arguments | Notes |
|---|---|---|
| ⚠ `subscriptions_cancel` | `id` | Cancels a member subscription (POST /subscriptions/{id}/cancel). |

### `ticket_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `ticket_types_list` | `eventDateId? limit? cursor? workspace?` | Lists ticket types (the price tiers sold for an event date, e.g. |
| `ticket_types_get` | `id` | Detail of a ticket type (GET /ticket-types/{id}). |
| ▣ `ticket_templates_list` | — | Ticket templates of the workspace: reusable ticket-type definitions (price, capacity, member discount/gate, buyer form fields), in display order (GET /ticket-templates). |
| `ticket_types_create` | `eventDateId name description? price currency? capacity maxPerOrder isVisible organizerAbsorbsFee saleStartsAt? saleEndsAt? seatsioCategoryKey? priceStages? maxPerCustomer? sortOrder? instructions? accentColor? membersOnlyEnabled? membersOnlyPlanId? imageUrl?` | Creates a ticket type for a date (POST /ticket-types). `priceStages`: up to 5 `{name, price, endsAt?, quantity?}` before the final `price`. On a seated event the seat map zone decides `capacity`. |
| ⚠ `ticket_types_update` | `id name? description? price? currency? capacity? maxPerOrder? isVisible? organizerAbsorbsFee? saleStartsAt? saleEndsAt? seatsioCategoryKey? priceStages? maxPerCustomer? sortOrder? instructions? accentColor? membersOnlyEnabled? membersOnlyPlanId? imageUrl?` | Updates a ticket type — price and stages, stock, limits, visibility (PATCH /ticket-types/{id}). `priceStages` REPLACES every stage. |
| ⚠ `ticket_types_delete` | `id` | Deletes a ticket type (DELETE /ticket-types/{id}). |
| `ticket_templates_create` | `name price currency? maxPerOrder? organizerAbsorbsFee? isActive? sortOrder? fields? description? capacity? accentColor? includes? instructions? discount? membersOnlyPlanId?` | Creates a reusable ticket template (POST /ticket-templates). |
| ⚠ `ticket_templates_update` | `id name? price? currency? maxPerOrder? organizerAbsorbsFee? isActive? sortOrder? fields? description? capacity? accentColor? includes? instructions? discount? membersOnlyPlanId?` | Edits a ticket template; only the fields sent are written and `null` clears an optional one (PATCH /ticket-templates/{id}). |
| ⚠ `ticket_templates_delete` | `id` | Deletes a ticket template (soft delete, no restore through the API); ticket types already created from it keep working (DELETE /ticket-templates/{id}). |
| `ticket_templates_instantiate` | `id eventDateId name? price? capacity?` | Creates a ticket type on an event date by copying a template (price, capacity, discount, members-only gate, buyer form) |

### `tickets_*`

| Tool | Arguments | Notes |
|---|---|---|
| `tickets_access` | `code` | Access status of a ticket by its QR code — read-only, it does not admit (GET /tickets/{code}/access). |
| `tickets_checkin` | `code` | Checks a ticket in by its QR code (POST /tickets/{code}/checkin). |
| ⚠ `tickets_reassign` | `code eventDateId? ticketTypeId? seatLabel?` | Moves an already sold ticket to another date and/or ticket type — for a postponement, without refunding and reselling (PATCH /tickets/{code}). |
| `tickets_resend` | `code` | Resends a ticket QR and email to the buyer (POST /tickets/{code}/resend). |
| ⚠ `tickets_checkin_undo` | `code` | Undoes a door check-in so the ticket is valid again (DELETE /tickets/{code}/checkin), to fix a wrong scan; it is recorded in the audit log. |

### `venues_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `venues_list` | `limit? cursor? workspace?` | Lists the venues (physical places where events happen) |
| `venues_get` | `id` | Detail of a venue (GET /venues/{id}). |
| `venues_create` | `name address city country capacity? latitude? longitude?` | Creates a venue (POST /venues). |
| ⚠ `venues_update` | `id name? address? city? country? capacity? latitude? longitude? portalVisible?` | Updates a venue (PATCH /venues/{id}). |
| ⚠ `venues_delete` | `id` | Deletes a venue (DELETE /venues/{id}). |

### `waitlist_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `waitlist_list` | `city? limit? cursor?` | Per-city waitlist entries of the workspace's landing, newest first (GET /waitlist). |
| `waitlist_join` | `city name contact source?` | Adds a person to the per-city waitlist of an enterprise landing (POST /waitlist). |

### `webhooks_*`

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `webhooks_list` | `limit? cursor? workspace?` | Lists the webhooks the organizer registered to receive sale events (sale.confirmed, sale.refunded) |
| `webhooks_create` | `url events secret?` | Registers a webhook for sale events (POST /webhooks). Deliveries are paused platform-wide: nothing is sent. |
| ⚠ `webhooks_update` | `id url? events? active?` | Edits a webhook — url, events or active — keeping its signing secret (PATCH /webhooks/{id}). |
| ⚠ `webhooks_delete` | `id` | Deletes a webhook (DELETE /webhooks/{id}). |

### `website_*`

| Tool | Arguments | Notes |
|---|---|---|
| `website_get` | — | Website configuration of the workspace: landing texts, social links, accent color, template, section visibility/order and the public listing state (`published`, `canPublish`, `profileListable`) |
| ⚠ `website_put` | `name tagline bio instagramUrl tiktokUrl youtubeUrl accentColor webTemplate webSections` | Saves the workspace website configuration (PUT /website). |
| ⚠ `website_set_published` | `published` | Lists or unlists the organization's public page in /artistas (PUT /website/published); send the desired state. |

### `whoami`

| Tool | Arguments | Notes |
|---|---|---|
| `whoami` | — | User, workspaces and API key scope (`read` or `write`) |

### `workspaces_*`

| Tool | Arguments | Notes |
|---|---|---|
| `workspaces_create` | `name slug` | Creates a new workspace; the caller becomes its ADMIN (POST /workspaces). |

## Buyer — `/api/v1/customer/*` (buyer session)

Listed only when the connection carries the buyer session (`X-Customer-Session` header or `FT_CUSTOMER_SESSION`); the session is never a tool argument.

| Tool | Arguments | Notes |
|---|---|---|
| ▣ `customer_merch_orders` | `cursor?` | The session buyer's merch orders in the key's store only, newest first, 20 per page (GET /customer/merch-orders). |
| `customer_me` | — | Identity of the buyer this connection is signed in as (GET /customer/me), with the session expiry. |
| ▣ `customer_tickets` | `limit? cursor?` | The buyer's tickets — CONFIRMED sales only, across every workspace (GET /customer/tickets). |
| `customer_ticket_get` | `id` | Detail of one ticket held by the buyer — a deep link from the list (GET /customer/tickets/{id}). |
| ▣ `customer_membership` | `workspaceId` | Membership status of the buyer in one workspace: plan, validity, and whether members-only content is visible (GET /customer/membership). |
| `customer_newsletter` | `workspaceId` | Whether the buyer is subscribed to one workspace's newsletter (GET /customer/newsletter → `subscribed`). |
| `customer_profile` | — | Profile of the buyer — name and phone (GET /customer/profile). |
| `customer_order_pending` | `eventDateId?` | The buyer's PENDING order whose hold is still alive — seats, total and expiry — or `order: null` (GET /customer/orders). |
| `customer_order_get` | `id` | Status of one of the buyer's orders: `approved`, `pending` (normal for async payments, retry later) |
| ▣ `customer_addresses_list` | — | The buyer's saved shipping addresses, at most 10, the default first (GET /customer/addresses). |
| ⚠ `customer_ticket_cancel` | `id` | Cancels a purchase made by the buyer, only while it is still unpaid (POST /customer/tickets/{id}/cancel). |
| `customer_subscribe` | `planId` | Starts a membership subscription and returns the payment URL — the agent never handles the charge (POST /customer/subscriptions). |
| ⚠ `customer_subscription_cancel` | `workspaceId` | Cancels the membership held by the buyer in one workspace (POST /customer/subscriptions/cancel). |
| ⚠ `customer_order_release` | `id` | Abandons the buyer's PENDING order and returns its stock and seats, so they can start over (POST /customer/orders/{id}/release). |
| `customer_newsletter_unsubscribe` | `workspaceId` | Unsubscribes the buyer from one workspace's newsletter (DELETE /customer/newsletter). |
| ⚠ `customer_profile_update` | `name? phone?` | Edits the buyer profile: name and phone (PATCH /customer/profile). |
| `customer_logout` | — | Revokes the buyer session this connection carries (POST /customer/logout). |
| `customer_addresses_create` | `label? recipientName phone? departmentCode cityCode address addressExtra? isDefault?` | Saves a shipping address for the buyer (POST /customer/addresses). |
| ⚠ `customer_addresses_update` | `id label? recipientName? phone? departmentCode? cityCode? address? addressExtra? isDefault?` | Partially updates one of the buyer's addresses; omitted fields are left untouched (PATCH /customer/addresses/{id}). |
| ⚠ `customer_addresses_delete` | `id` | Deletes one of the buyer's addresses (DELETE /customer/addresses/{id}); deleting the default promotes the most recent remaining one. |

## Buyer community and live chat (enterprise key + buyer session)

Registered only when the connection carries both the enterprise service key and the buyer session.

| Tool | Arguments | Notes |
|---|---|---|
| `customer_community_me` | — | The session buyer's state in the key's community: membership, whether they can interact (false when banned) |
| ▣ `customer_community_channels` | — | Active channels of the key's community, Announcements first and then the buyer's city (GET /customer/community/channels). |
| ▣ `customer_community_feed` | `channel? limit? cursor?` | Community feed as the session buyer sees it, newest first (GET /customer/community/feed). |
| `customer_community_post_get` | `id` | Permalink of one community post, with `body` (Markdown) |
| ▣ `customer_community_comments` | `id limit? cursor?` | Visible comments of a post, oldest first, with `parentId` for replies (one level; a parent always comes before its replies) |
| ▣ `customer_community_meetups` | `limit?` | Upcoming and in-progress PUBLISHED meetups of the community, soonest first (GET /customer/community/meetups). |
| `customer_community_meetups_get` | `id` | One community meetup with the buyer's `myRsvp` (GET /customer/community/meetups/{id}). |
| `customer_live_chat` | `id limit?` | Latest chat messages of a live stream, oldest first (GET /customer/lives/{id}/chat). |
| `customer_community_comments_create` | `id body parentId?` | Comments on a community post as the session buyer, or replies to a visible top-level comment of the SAME post with `parentId` (POST /customer/community/posts/{id}/comments). |
| ⚠ `customer_community_comments_delete` | `id` | Deletes one of the buyer's own comments; a top-level comment takes its replies with it (`deletedIds`) |
| `customer_community_react` | `id` | Puts the buyer's reaction on a post (POST /customer/community/posts/{id}/reactions). |
| `customer_community_unreact` | `id` | Removes the buyer's reaction from a post (DELETE /customer/community/posts/{id}/reactions). |
| `customer_community_posts_report` | `id reason detail?` | Reports another member's post to the community's moderation queue (POST /customer/community/posts/{id}/report). |
| `customer_community_comments_report` | `id reason detail?` | Reports a comment to the community's moderation queue (POST /customer/community/comments/{id}/report). |
| `customer_community_rsvp` | `id` | Confirms the buyer's attendance to a meetup and returns it updated (POST /customer/community/meetups/{id}/rsvp): `myRsvp` is GOING, or PENDING when the meetup needs approval. |
| `customer_community_rsvp_cancel` | `id` | Cancels the buyer's attendance (frees the seat) |
| `customer_live_chat_send` | `id text idempotencyKey?` | Posts a message in a live stream's chat as the session buyer (POST /customer/lives/{id}/chat/messages); every viewer receives it. |

## Superadmin — `/api/admin` (stdio with `FT_ADMIN_SESSION` only)

| Tool | Arguments | Notes |
|---|---|---|
| `admin_whoami` | — | Identity of the superadmin in the active session (GET /api/admin/me). |
| ▣ `admin_workspaces` | `q? status? limit? cursor?` | Lists tenants/workspaces cross-tenant (GET /api/admin/workspaces). |
| ▣ `admin_users` | `q? role? workspaceId? limit? cursor?` | Lists global users cross-tenant (GET /api/admin/users). |
| ▣ `admin_tokens` | — | Platform service tokens (PATs): which headless credentials exist and when they were used (GET /api/admin/tokens). |
| ▣ `admin_audit_log` | `action? actorId? targetType? from? to? limit? cursor?` | Superadmin audit log (GET /api/admin/audit-log). |
| `admin_workspaces_get` | `id` | Detail of a workspace/tenant (GET /api/admin/workspaces/{id}). |
| `admin_workspaces_create` | `name slug type country email?` | Creates a workspace/tenant (POST /api/admin/workspaces). |
| ⚠ `admin_workspaces_update` | `id name? slug? type? isPublished? webTemplate? customDomain? customDomainVerifiedAt?` | Updates a workspace/tenant (PATCH /api/admin/workspaces/{id}). |
| `admin_workspaces_plan_get` | `id` | Current platform plan of a workspace, inherited from its Organization: `planSlug`/`planName` (null if none) |
| ⚠ `admin_workspaces_assign_plan` | `id planSlug` | Assigns a platform plan by hand — an assisted sale, bypassing Stripe self-service (POST /api/admin/workspaces/{id}/plan). |
| ⚠ `admin_workspaces_suspend` | `id` | Suspends a workspace/tenant (POST /api/admin/workspaces/{id}/suspend). |
| ⚠ `admin_workspaces_delete` | `id` | Soft-deletes a workspace: sets `deletedAt`, never removes rows, sales or buyers (DELETE /api/admin/workspaces/{id}). |
| `admin_workspaces_restore` | `id` | Restores a suspended workspace (POST /api/admin/workspaces/{id}/restore). |
| `admin_users_get` | `id` | Detail of a global user (GET /api/admin/users/{id}). |
| ⚠ `admin_users_update` | `id role? banned?` | Updates a user's role or ban (PATCH /api/admin/users/{id}). |
| ⚠ `admin_impersonate` | `targetUserId? workspaceId?` | Starts impersonating a user/workspace — returns a token (POST /api/admin/impersonate). |
| `admin_impersonate_stop` | — | Ends the active impersonation (POST /api/admin/impersonate/stop). |
| ▣ `admin_platform_plans_list` | — | Lists the platform plans (GET /api/admin/platform-plans). |
| `admin_platform_plans_get` | `id` | Detail of a platform plan (GET /api/admin/platform-plans/{id}). |
| `admin_platform_plans_create` | `name slug priceMonthly priceYearly priceBiannual? isActive maxEvents? memberships? content? fanDatabase? directMessages? streaming? customLanding? dataExport? seatMaps? customDomain? analytics?` | Creates a platform plan (POST /api/admin/platform-plans). |
| ⚠ `admin_platform_plans_update` | `id name? priceMonthly? priceYearly? priceBiannual? isActive? sortOrder? maxEvents? memberships? content? fanDatabase? directMessages? streaming? customLanding? dataExport? seatMaps? customDomain? analytics?` | Updates a platform plan (PATCH /api/admin/platform-plans/{id}). |
| ▣ `admin_feature_flags_list` | `key? scope? scopeId?` | Lists feature flags, optionally by key (GET /api/admin/feature-flags). |
| ⚠ `admin_feature_flags_set` | `key scope scopeId? enabled` | Enables/disables a feature flag in a scope (PUT /api/admin/feature-flags/{key}). |
| ▣ `admin_crm_campaigns` | `channel? status? limit?` | Lists the master CRM campaigns launched by the team (GET /api/admin/crm/campaigns). |
| `admin_crm_campaigns_get` | `id` | Detail of a master CRM campaign: filter, sender, counters and batches (GET /api/admin/crm/campaigns/{id}). |
| `admin_crm_audience_preview` | `filter sender?` | Counts the audience of a CRM filter without sending or creating anything (POST /api/admin/crm/audience/preview): counters per channel, a sample of up to 10 people masked on the server, who can sign as sender and, if… |
| ▣ `admin_crm_quota` | — | Daily WhatsApp quota and already committed batches of the master CRM (GET /api/admin/crm/quota). |
| `admin_crm_options` | — | Options to build a CRM filter: cities, facets (genre/format), membership plans and templates (GET /api/admin/crm/options). |
| ▣ `admin_crm_events` | `purpose query? senderWorkspaceId?` | Searches shows for a CRM filter or campaign (GET /api/admin/crm/events). |
| `admin_crm_event_dates` | `eventIds` | Dates (performances) |
| `admin_crm_organizations` | `query?` | Searches active organizations by name or slug for the CRM filter (`scope.level: 'orgs'`) |
| ▣ `admin_crm_suppressions` | `query? scope? limit?` | Master CRM unsubscribes (suppressions), most recent first, with the email masked (GET /api/admin/crm/suppressions). |
| ▣ `admin_settlements_list` | `status? organizationId? limit? cursor?` | EVENT settlements of every organization, newest first (GET /api/admin/settlements); membership settlements are not listed, same as in the dashboard. |
| `admin_settlements_get` | `id` | Detail of a settlement of any organization (GET /api/admin/settlements/{id}). |

---

## Not exposed, on purpose

| Operation | Why |
|---|---|
| `POST /sales/{id}/refund` | Refunds move money back to buyers; OpenAI's plugin review rejects it. Dashboard, `/api/v1` and the CLI keep it |
| `POST /products`, `PATCH /products/{id}`, `POST /products/{id}/status`, `POST /membership-plans`, `PATCH /membership-plans/{id}` | Selling digital goods (courses, downloads, memberships) is barred by the same review. Reads and deletes stay |
| `POST /auth/device/code`, `POST /auth/device/token` | Device-flow mechanics — driven by the server's own authorization server, not by an agent |
| `POST /api-keys`, `DELETE /api-keys/{id}` | Minting and revoking credentials belongs in the CLI, with a human at the keyboard |
| `POST /tokens`, `DELETE /tokens/{id}` | Same, for platform PATs |
| `POST /api/customer-auth/enterprise-exchange` | Mints third-party buyer sessions — server-to-server between free-admin and the integrator |
| `POST /auth/signup`, `POST /customer/auth/request`, `POST /customer/auth/verify` | Account and buyer-session bootstrap: the MCP gets its credentials from its own consent page. Sign-up is `ft signup` in the CLI |
| `POST /customer/purchase-sessions…`, `POST /customer/orders`, `POST /customer/orders/{id}/payment…` | Headless checkout of an enterprise landing page: every step needs a browser (seat map hold, payment widget, allowlisted `returnUrl`). An agent buys through `public_orders_create`; the `customer_order_*` reads and release do exist |
| `POST /merch/orders`, `POST /merch/orders/{code}/payment/card`, `POST /merch/discount-codes/preview` | Landing merch checkout: buyer ID document, stock hold and a card token. `merch_catalog` and `merch_orders_lookup` are tools |
| `POST /merch/products/images/upload-url` | Signed upload URL for raw file bytes; uploading from disk is `ft merch products` |
| `POST /customer/newsletter` | Records the buyer's consent to the landing's versioned text — consent is the buyer's, not an agent's. `customer_newsletter` and `customer_newsletter_unsubscribe` are tools |
| `POST /raffles/{slug}/entries` | Records the person's answers and the consents they accepted on the landing — same rule. `raffles_get` reads the form |
| `POST /customer/lives/{id}/chat/token` | Browser Realtime JWT; agents use `customer_live_chat` / `customer_live_chat_send` |
| `/api/admin` writes marked `x-ft-mcp: { expose: false }` | Settlement writes, CRM campaign sends, suppressions and test sends: they send real messages or move money. The CLI (`ft admin …`) keeps them |

A guard test in the server (`src/coverage.test.ts`) fails if the contract grows a
new operation and nobody gives it a tool, so this list stays honest. The `ft`
CLI reaches every one of them with `ft api <method> <path>`.

> **`sales_create` is not idempotent.** The API accepts an `Idempotency-Key`
> header on `POST /sales` (free-admin#677), but the tool does not send one yet,
> so a blind retry after a network timeout creates a **second real sale or
> comp**. Before retrying, confirm with `sales_list` filtered by `buyer` or
> `reference` whether the first one landed.
