# Flurro Reddit Marketing Case Study Dataset

An evidence-tracked collection of Reddit marketing campaign candidates, prepared for source review and eventual GTM research. The project preserves source claims and uncertainty; inclusion does not mean a case study has been independently verified.

## Current status

| Dataset stage | Records | Status |
|---|---:|---|
| v2.0 raw extraction | 157 | Preserved as supplied |
| v2.1 review set | 155 review, 2 rejected, 0 qualified | Normalized from v2.0; full pages not independently fetched |
| Additions, 2026-12-28 | 13 (10 tier A, 3 tier B) | Summarised from source pages; all in review, not merged into v2.1 |
| Official-source additions, 2026-12-30 | 180 (171 qualified, 9 review) | Direct Reddit Ads case pages; metrics are source-reported; campaign overlap leads are flagged |
| v2.2 source recovery | 30 prioritized from 155 review candidates | Queue prepared; retrieval not started |
| File-level collection | 350 (171 qualified, 177 review, 2 rejected) | 157 raw + 13 prior additions + 180 official additions; v2.1 is a normalized view of the raw set |

The v2.0 export reports metrics for 132 records. It marks 81 sources medium confidence and 76 low confidence; 33 company/client identities are anonymized. These are export-level counts, not independent validation results. The record-level Reddit role summary is unresolved: 112 say `primary`, 15 `one_channel`, and 30 have no role extracted, despite the raw summary claiming 142 primary.

## Navigate the repository

- [Raw v2.0 export](data/raw/v2.0/reddit_case_studies.json)
- [v2.1 review records](data/review/v2.1/records/)
- [v2.1 excerpt captures](data/review/v2.1/source_captures/)
- [v2.1 master JSONL](data/review/v2.1/master.jsonl)
- [v2.1 manifest](data/review/v2.1/manifest.json)
- [v2.1 audit report](data/review/v2.1/audit-report.md)
- [v2.1 campaign overlap review](data/review/v2.1/campaign-dedup-review.csv)
- [v2.2 recovery plan](research/recovery/v2.2/recovery_plan.md)
- [v2.2 ranked recovery queue JSON](research/recovery/v2.2/recovery_queue.json)
- [v2.2 recovery queue CSV](research/recovery/v2.2/recovery_queue.csv)
- [v2.2 status and scoring](research/recovery/v2.2/source_recovery_status.json)
- [New records, 2026-12-28](data/additions/2026-12-28/reddit_case_studies.json)
- [Official-source additions, 2026-12-30](data/additions/2026-12-30/reddit_case_studies.json)
- [GTM strategies from the new records](data/additions/2026-12-28/gtm_playbook.md)
- [Data dictionary](docs/data-dictionary.md)
- [Methodology](docs/methodology.md)
- [Changelog](docs/changelog.md)
- [Knowledge graph plan](knowledge-graph/README.md)

## Quick start

Open an individual record in `data/review/v2.1/records/`, or inspect the complete normalized collection in `master.jsonl` (one JSON object per line). The CSV recovery queue can be opened in a spreadsheet; the JSON queue retains nested evidence, provenance, and verification checklists.

With Node.js installed, parse the master JSONL without extra packages:

```sh
node -e "const fs=require('fs'); for (const line of fs.readFileSync('data/review/v2.1/master.jsonl','utf8').trim().split(/\\r?\\n/)) JSON.parse(line); console.log('JSONL is valid')"
```

Do not treat a non-null field as independently verified: check its cited source evidence and claim type.

## Collection and qualification

The raw v2.0 export is retained unchanged. v2.1 normalizes its extracted fields and preserves the raw record, excerpts, confidence, conflicts, and provenance. Its Markdown captures are generated from the export excerpts; they are not full source pages. v2.2 ranked recovery candidates only; retrieval had not started when that queue was created. The 2026-12-30 additions were retrieved directly from Reddit for Business case pages.

Candidate records are leads. `review` means evidence or extraction needs further checking; `rejected` means the item does not currently meet the case-study bar; `qualified` requires source evidence for an identifiable company/campaign, objective or problem, actual Reddit strategy and execution, specific tactics or a concrete execution description, and reported outcomes or concrete lessons. No v2.1 record is currently qualified. The separate 2026-12-30 addition contains 171 qualified and 9 review records; its official source pages are linked, while full page copies are not stored.

Missing values remain null or empty when the export did not provide them. Source-reported metrics, conflicts, and analytical assessments are kept distinct. Reddit's presence in a multi-channel campaign is not sufficient to attribute its outcomes to Reddit.

## Knowledge graph objective

The intended graph will connect evidence-backed companies, campaigns, audiences, subreddits, strategies, tactics, tools, metrics, outcomes, and sources. Graph construction is planned; the repository does not yet contain a production graph. The qualified additions remain outside the v2.1 master file. See [knowledge-graph/README.md](knowledge-graph/README.md).

## Provenance and use

Every record should retain source URLs and evidence references. Anonymized identities stay anonymized unless the source explicitly identifies them. Shared URLs and same-company records are deduplication leads, not proof of duplicate campaigns. See [docs/methodology.md](docs/methodology.md) for the review rules and [docs/data-dictionary.md](docs/data-dictionary.md) for field conventions.

