# Changelog

## 2026-12-31 — Curated v3.0 master

- Added a 350-record qualified master at `data/curated/v3.0/master.jsonl`, with a record-level quality gate, source validation, and source provenance.
- Reviewed all 350 earlier records and 97 newly found official Reddit URLs. The curated set retains 262 earlier records and replaces 88 under-supported, unresolved, or duplicate entries with 88 distinct official case pages.
- Merged duplicate Contiki source records into one case with corroborating evidence, and replaced the legacy Football Manager 26 summary with its direct official source page.
- Added the v3.0 audit report and a 447-row selection audit covering every old record and candidate URL.
- Source-reported metrics remain attributed to their pages; no independent measurement audit is claimed.

## 2026-12-30 — Official-source case-study additions

- Added 180 direct Reddit for Business advertiser records (`reddit-ext-141` to `reddit-ext-320`) under `data/additions/2026-12-30/`.
- After source review, all 180 meet the qualification bar and all 437 listed metric values match source text.
- Replaced likely campaign duplicates and unavailable URLs with other official case pages; same-company campaign decisions are recorded on the records.
- Full source page copies were not saved in the repository.

## 2026-12-28 — Additional case studies

- Added 13 records (`reddit-ext-128` to `reddit-ext-140`) under `data/additions/2026-12-28/`.
- Ten records cleared source review; three remain in review for a metric conflict, low-confidence identity/metrics, or thin execution detail.
- Raw v2.0 and historical v2.1 files remain unchanged.

## v2.2 — Source recovery queue

- Ranked 155 v2.1 review candidates and selected 30 for source recovery.
- Added recovery queue JSON/CSV, plan, status report, and reproducible build script.
- This queue was superseded by the source review documented in v3.0.

## v2.1 — Normalized review set

- Normalized 157 records from the v2.0 export into individual JSON records and a master JSONL.
- Preserved excerpt-only source captures, raw records, provenance, conflicts, and confidence labels.
- Status at build: 155 review, 2 rejected, 0 qualified. No complete source pages were independently retrieved in that phase.

## v2.0 — Supplied scraping export

- Preserved the 157-record export as provided.
- The export reports metrics for 132 records and source confidence labels of 81 medium and 76 low.
