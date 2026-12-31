# Virginia 2027 bills — data contract

The public page at `/virginia-2027-bills` opens on the **new 2027 filings**. Measures carried over from 2026 are a second array and appear only when Continued from 2026 is selected. Do not copy raw LIS CSV files into this repo or into `public/`.

The React page, filters, and counts read one file:

`src/content/virginia-2027-bills.json`

Replacing that file with a later capture does **not** require editing components, as long as the fields in this document stay present.

## Refresh (repeatable)

Daily filing updates are a handoff from the CoS watch to Web. The ingestion steps live in the research runbook (daily LIS snapshot, join, categorize from title and official summary only). This website does not download those CSVs. When Web receives a full `bills.json` (both filing classes):

```bash
node scripts/install-virginia-2027-bills.mjs path/to/bills-new-2027.json
node --experimental-strip-types --test src/lib/virginia-2027-bills.test.ts
npx vite build
```

The install script:

- Requires both `new_2027_filing` (`carried_over: false`) and `continued_from_2026` (`carried_over: true`). A new-only file is refused so the continued set is not dropped.
- Writes `new_filings` and `continued`. `filing_class` must match `carried_over`. Continued rows may only keep the category `continued-uncategorized`.
- Requires a bill number, official title, chamber, status, and `https://lis.virginia.gov/` detail URL on every row.
- Keeps `introduction_date` on every new and continued row. This must be the official LIS `Introduction_date` from `BILLS.CSV`, written `M/D/YYYY`. If LIS has not posted a date, the field is left blank and the page shows “Date not posted”. The installer never fills it from `captured_at`, the file time, or the watch run time. Missing dates are logged as `introduction_date_missing_ids` and do not block the install.
- Deletes `source_fields` (the raw LIS column echo) before writing.
- Leaves every other sourced field as it arrived, including null summaries and null committees.
- Writes `src/content/virginia-2027-bills.json` and does not edit `src/routes/virginia-2027-bills.tsx`.

Official files the runbook reads (link out; do not vendor them):

- `https://lis.blob.core.windows.net/lisfiles/20271/BILLS.CSV`
- `https://lis.blob.core.windows.net/lisfiles/20271/HISTORY.CSV`
- `https://lis.blob.core.windows.net/lisfiles/20271/Summaries.csv`
- `https://lis.blob.core.windows.net/lisfiles/20271/Sponsors.csv`
- `https://lis.blob.core.windows.net/lisfiles/20271/Members.csv`
- `https://lis.blob.core.windows.net/lisfiles/20271/Committees.csv`

Party is not in those CSVs. The ledger joins it from chamber roster snapshots. This repo does not publish those snapshots.

## Official filed date (daily 8 AM watch)

The public tracker does not fetch LIS itself. The daily 8 AM changed-bill routine (Chief of Staff bill-watch, CloudAgent `bc-527b98e1-aac5-5696-b2c2-118e59e362fe`) builds the research ledger and hands a full `bills.json` to Web, which runs `scripts/install-virginia-2027-bills.mjs`. That routine lives outside this repo. It must keep carrying the official filed date or the New 2027 “which bills are new?” filters will go blank after a refresh.

How to populate `introduction_date`:

1. Read `https://lis.blob.core.windows.net/lisfiles/20271/BILLS.CSV` (session code `20271`). The official field is `Introduction_date`, written `M/D/YYYY`.
2. Copy that value, unchanged, onto **every** row in both filing classes: `new_2027_filing` and `continued_from_2026`. Map it to `introduction_date`.
3. If LIS has left `Introduction_date` empty for a bill, write an empty string (or omit a guessed value). The installer will store a blank and the page will show “Date not posted”.
4. Do **not** use `captured_at`, the watch run time, a scrape timestamp, `Full_text_date1`, or a history-event date as a stand-in. Those are not the official filed date.
5. Do not drop the field during the join, categorize, or install steps. The installer now logs `introduction_date_missing` and `introduction_date_missing_ids` so a stripped refresh is visible in the daily log.

The Nov 13, 2026 capture already has an official `introduction_date` on all 26 new filings and all 443 continued records. Live `BILLS.CSV` on Nov 17, 2026 still matches those dates, with none missing.

## Shape the page reads

Top level: `meta`, `taxonomy`, `new_filings`, `continued`. The page opens on `new_filings`. `continued` is the carried-over set.

`meta` used on the page: `session_code`, `session_label`, `captured_at`, `source_primary`, `sources_joined`, `counts`, `publish_status`, `subset`, `notes`.

`taxonomy[]`: `id`, `label`. Optional `keywords` are unused by the page. Category names come from this list, then from the bill's own `category_label` if an id is new.

Each row in either array:

| Field | Shown as |
| --- | --- |
| `bill_number` | Card heading |
| `measure_kind` | Under the number (House Bill, Senate Bill, Senate Resolution, …) |
| `title` | Official title, unedited |
| `chamber` | Chamber filter and card |
| `introduction_date` | Official filed date. This is LIS `BILLS.CSV` column `Introduction_date` (`M/D/YYYY`). Shown on every card as “Filed Nov 12, 2026”. If it is missing or not a real LIS date, the card says “Date not posted”. A small New badge is added when the date is within the last 7 days (America/New_York). |
| `chief_patron_name`, `chief_patron_id`, `sponsors[]` | Patrons. Role is Delegate if the member id starts with `H`, Senator if it starts with `S`. Anything else is shown without a role word. |
| `sponsors[].patron_type` | Printed as stored (`1 - Chief Patron`, `2 - Chief Co-Patron`, …) |
| `chief_patron_party`, `chief_patron_party_code`, `chief_patron_party_source` | Party line, only when the code is present. Co-patrons get a party only if a future row actually carries one. |
| `house_committee_name` / `house_committee_id`, `senate_committee_*` | Committee line. If both names are null, the card says the committee is not in this LIS capture. |
| `status_label` | Status filter and card |
| `lis_detail_url` | Official LIS link |
| `lis_text_url` | Bill text link when it is a non-empty URL. Otherwise the card says the text link is not in this capture. |
| `summary_type`, `summary_plain` | Official summary when `summary_plain` is non-empty. Otherwise the card says Summaries.csv has no row. |
| `categories[]` | Editorial category, confidence, evidence, evidence source |
| `category_ids`, `primary_category_*` | Counts and the primary mark. A bill counts once per category id even if listed twice. |
| `filing_class`, `carried_over` | Gate. Anything else is withheld and called out. Not shown as a filing. |
| `history_event_count` | Mentioned in the source note only. No invented timeline. |

Not published: `source_fields`, raw CSV snapshots, roster JSON.

## Filters and counts

All filters AND together. An empty filter matches every new filing.

- Search: bill number, official title, patron names (chief and sponsors). `SB837` and `sb 837` both match. Summary text is not searched.
- Category: bill's category ids. Secondary categories count. Counts on the chips are for the full new-filing set, so they do not shrink when another filter is on.
- Patron: chief patron or any sponsor, labeled Delegate or Senator from the member id.
- Chamber: `chamber`.
- Filing: omitted or `new` is the 19 new filings. `continued` is only `continued_from_2026`. Party, chamber, patron, status, category, and search then run inside that set. They do not mix the two sets.
- Party: chief patron party code. The Republican and Democrat buttons set this same filter and read `chief_patron_party_code` inside the selected filing set. A co-patron does not change it. A missing roster party stays blank (`Unavailable`). `missing` is offered in the party menu only when some chief patron in that set has no code.
- Status: exact `status_label`.
- Filed date: `filed=today`, `filed=7d`, `filed=30d`, or `filed=older30`. These are relative to today in America/New_York and use only the official `introduction_date`. Last 30 days is 30 days or fewer. Older than 30 days is the complement: more than 30 days before today, with no gap or overlap at the 30-day boundary. A bill with no official date does not match a date window. Counts on the pills are for the current filing set (new or continued) and do not shrink when another filter is on.

Sort is newest official `introduction_date` first, then bill number. Unposted dates sort last. Sorting does not drop rows. The default page (no query string) is the New 2027 view, showing every new filing in that newest-first order.

## Categories are editorial

They are not LIS subject codes. Confidence stays the value in the file:

- `high` — official summary supports the category
- `medium` — official title only
- `low` — thin title, provisional
- `unsupported` — no category justified

Do not invent a summary, a sponsor, a status, a party, or a subject to fill a hole. Leave the null and let the page say it is missing.

## Capture 2026-11-13

The CoS watch handed Web a full `bills.json` captured `2026-11-13T08:25:51-05:00`. The install kept both arrays: 26 new filings and 443 continued. Added SB853 (Saddam Azlan Salim, Democrat, Courts of Justice), SB854, SB855, and SB856 (Bill DeSteph, Republican; Finance and Appropriations, Finance and Appropriations, and Commerce and Labor), and SB857 (Barbara A. Favola, Democrat, Education and Health). Categories are the ledger's: Courts & Justice, Taxation, Taxation, Energy & Data Centers, and Education (K-12). SB852's co-patron list is the only other change. The five new bills (SB853–SB857) have official `SUMMARY AS INTRODUCED` text. Their plain-language summaries are now written from those official summaries (`sourceUsed: lis-summary`, `reviewed: false`). Nine continued bills whose official LIS summary was only a thin heading (HB1315, HB1520, SB708, SB709, SB710, SB811, SB821, SB829, SB833) have plain-language summaries written from the official bill text (`sourceUsed: bill-text`, `reviewed: false`). Nine continued chief patrons still have no roster party. Co-patron party is not filled in.

## Page

- The route is public. The sitemap builder includes it.
- Home links to it. Other Resources and the footer Virginia column do too.
- Build check for this page is `npx vite build`.
- Official LIS links, the capture time, editorial categories, and missing-data notes stay on the page. Do not fill a blank with a guessed summary, sponsor, status, or party.

## Plain-language summaries

Each bill card has a gold **Summary of Bill** button (navy lettering) that opens a short kitchen-table summary. Those summaries live in a **separate** file, so a daily ledger install cannot overwrite them:

`src/lib/va2027-bill-summaries.json`

The file is keyed by bill number (`SB852`, `HB1532`, …). Each entry has `summary`, `status` (`ok` or `pending`), `sourceUsed` (`lis-summary`, `bill-text`, or `title`), `generatedAt`, `reviewed` (`true` or `false`), and `sourceFingerprint`. The fingerprint records the official source the entry was generated from: `summary_plain`, `lis_text_url`, `full_text_doc1`, and `full_text_date1`. Entries written from official bill text also store `textHash`, the SHA-256 of the exact official text copy kept in `src/lib/va2027-bill-text-sources/{bill}.txt`.

If a bill in `src/content/virginia-2027-bills.json` has **no** entry in the summaries file, the page still shows the button and the modal says the summary is pending. It never leaves the modal blank and never invents a summary. The pending sentence depends on what LIS has actually posted:

- If LIS has posted an official summary (`summary_plain`) or a bill-text link, the modal says we have not written a plain-language summary yet and points to the official summary and/or text below. It does **not** claim LIS is missing a summary when one is already on the card.
- If LIS has posted neither an official summary nor a bill-text link, the modal says LIS has not posted a summary yet, so we have not written one.

Published summaries written from the official LIS summary use the usual editorial label. Summaries written from official bill text use this label: “Plain-language summary written from the bill text by aguyonx, not an official LIS summary.” The bill-text link in that modal also shows the official text version date (`full_text_date1`).

### Official-summary corrections (site-owned)

The research ledger picks `SUMMARY AS INTRODUCED` whenever a bill has one, so a continued bill that LIS now shows under a later summary (for example `SUMMARY AS PASSED SENATE`) can arrive with the introduced text. `src/lib/va2027-lis-summary-overrides.json` holds site-owned corrections, each copied word for word from the official LIS summary of the bill's current version. `scripts/install-virginia-2027-bills.mjs` applies them on every install and lists the bill numbers in `summary_overrides_applied`, so the daily ledger install cannot undo them. Do not edit the research ledger for this. SB42 and 74 additional carried-over bills (75 total) were corrected on Dec 31, 2026 (Scott approved): each card now shows its latest official LIS summary (as passed House or Senate), its plain-language summary is rewritten from that latest summary, and its `lis_text_url` / `full_text_doc1` / `full_text_date1` point to the latest verified LIS text version (e.g., `SB42S1`, `HB92S1`). The plain-language entry stays `reviewed: true`, and its `sourceFingerprint.summary_plain` matches the corrected summary so the daily summary check does not flag it.

### How a new bill gets a summary (daily 8 AM path)

The daily tracker updater (CloudAgent `bc-527b98e1-aac5-5696-b2c2-118e59e362fe`, via the CoS 8 AM bill-watch) already refreshes the research ledger and installs `src/content/virginia-2027-bills.json`. That install does **not** write or overwrite the summaries file. After each install, the routine must run this exact command from the website repo root:

```bash
node scripts/update-va2027-bill-summaries.mjs
```

That script compares each bill’s current `summary_plain`, `lis_text_url`, `full_text_doc1`, and `full_text_date1` to the stored `sourceFingerprint`. It then:

- Adds a `pending` stub (`reviewed: false`) for a ledger bill that has no summaries-file entry. It does not invent a summary.
- Flags an entry whose official source changed. It **never** overwrites an entry marked `reviewed: true`, including the summary text and the stored fingerprint.
- Does not auto-overwrite an unreviewed draft either; those source changes are flagged for a person to update.
- Runs `node scripts/check-bill-summaries.mjs` at the end. Exit 1 means there is a new pending stub, a source change to review, or a validator failure.

`check-bill-summaries.mjs` lists every bill that has no summaries-file entry, plus any `ok` summary that is too short or long (not 3–5 sentences) or that contains a digit or `$` not present in the official source used for that entry. For `sourceUsed: lis-summary` (and `title`) that official source is the LIS title and official summary. For `sourceUsed: bill-text` it also includes the stored official bill-text copy, and the checker fails if that file is missing or its SHA-256 does not match `sourceFingerprint.textHash`. A failing summary must stay `pending`. Never publish a summary that fails the check.

When writing or updating a summary by hand:

1. Read the official LIS summary (`summary_plain` / Summaries.csv) and, if that is missing or only a short heading, the official bill text at `lis_text_url` (keep a copy under `src/lib/va2027-bill-text-sources/` and record `textHash` plus `full_text_date1`). Write a 3–5 sentence plain-language summary at about an 8th-grade reading level. Use only facts in that official text. Do not invent effects, costs, numbers, dates, or a stance. Prefer “would” over “will.” If the official summary and text are still too thin to support three grounded sentences, store `status: "pending"` and leave `summary` empty.
2. Set `sourceUsed` to `lis-summary` or `bill-text`, store the current `sourceFingerprint`, and leave `reviewed: false` until Scott formally marks the entry reviewed. Existing reviewed entries stay `reviewed: true`.
3. Run `node scripts/check-bill-summaries.mjs` again, and include the summaries file (and any new bill-text source copies) in the same preview/production change as the ledger only after the validator is clean.

The install script itself prints `summaries_missing` and `summaries_missing_ids` so a missing entry is visible in the daily log. It does not fail the install, because a new filing should still go on the tracker as pending rather than block the update. The 8 AM update script then creates the pending stub and surfaces the gap.

## "Who it helps / Who pays" notes

`src/lib/va2027-bill-helps-pays.json` holds reviewed "Who it helps" and "Who pays" lines for Virginia 2027 bills, keyed by bill number. Missing or `pending` entries are never displayed on the site.

- **Sourcing rule (strict):** Every line must come only from official records — the official LIS summary, the official bill text, or the latest official Fiscal Impact Statement (FIS) from `lis.virginia.gov` / `lis.blob.core.windows.net`. Save the official source text used under `/workspace/research/va2027-helps-pays-sources/` (outside the repo). Never guess, editorialize, or include unverified numbers.
- **When a bill has no FIS yet:** Set `pays.text` to `"Not stated in the official record."` with `pays.notStated: true` and `pays.sourceLabel: "No fiscal impact statement is posted for this bill yet."`.
- **When multiple versions or FIS documents exist:** Use the latest version and its latest FIS, and name the version and date in `sourceLabel` / `date`.
- **Daily update:** The ledger installer never wipes `src/lib/va2027-bill-helps-pays.json`. Right after installing a new ledger, run:

```bash
node scripts/update-va2027-bill-helps-pays.mjs
node scripts/check-bill-helps-pays.mjs
```

The update script adds any newly appearing bills as `status: "pending"` without overwriting `reviewed` entries. Fill in the pending entries from the official record and re-run `node scripts/check-bill-helps-pays.mjs` to confirm schema, official LIS URLs, neutral language, and that every number appears in the saved official source text.
