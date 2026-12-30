# Changelog

## 2026-12-30 — Official-source case-study additions

- Added 180 direct Reddit for Business advertiser records (`reddit-ext-141` to `reddit-ext-320`) under `data/additions/2026-12-30/`.
- 171 records meet the published qualification bar; 9 remain in review. The new source URLs are unique against v2.0 and the earlier addition file.
- Replaced 12 likely campaign duplicates and 2 unavailable pages with other official case pages; flagged 25 same-company overlap leads for review.
- Metrics remain Reddit/client reported and were not independently audited. Full source page copies were not saved in the repository.
- v2.0 and v2.1 files remain unchanged. The file-level total is 350 records across the raw export and both addition batches.

## 2026-12-28 — Additional case studies

- Added 13 records (`reddit-ext-128` to `reddit-ext-140`) under `data/additions/2026-12-28/`, against a target of 200.
- Included fuller sources for 3 existing companies and a list of rejected candidates.
- Raw v2.0, v2.1 and v2.2 files are unchanged. No record is promoted to `qualified`.

## v2.2 — Source recovery queue

- Ranked 155 v2.1 review candidates and selected 30 for source recovery.
- Added recovery queue JSON/CSV, plan, status report, and reproducible build script.
- No pages fetched; no qualification decisions changed.

## v2.1 — Normalized review set

- Normalized 157 records from the v2.0 export into individual JSON records and a master JSONL.
- Preserved excerpt-only source captures, raw records, provenance, conflicts, and confidence labels.
- Status at build: 155 review, 2 rejected, 0 qualified.
- No complete source pages were independently retrieved in this phase.

## v2.0 — Supplied scraping export

- Preserved the 157-record export as provided.
- The export reports metrics for 132 records and source confidence labels of 81 medium and 76 low.

This changelog records repository artifacts. Source recovery for the v2.2 queue and knowledge graph construction remain separate work.

