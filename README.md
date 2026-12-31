# Flurro Reddit Marketing Case Study Dataset

An evidence-tracked collection of Reddit marketing case studies for GTM research. Source-reported claims stay attributed to their sources; inclusion does not independently prove causality or audit advertiser measurement.

## Curated v3.0

The primary dataset contains **350 qualified case studies**. Each has a named company or campaign, a stated objective or problem, specific Reddit execution, and a reported outcome or concrete lesson.

| Source group | Records |
|---|---:|
| Legacy cases retained after source review | 72 |
| 2026-12-28 additions that cleared review | 10 |
| Official Reddit case pages added on 2026-12-30 | 180 |
| Additional distinct official Reddit case pages | 88 |
| **Total** | **350** |

The earlier 350-record collection included cases that did not meet the quality bar. The curated set keeps 262 of those records and replaces 88 thin, unresolved, or duplicate entries with direct, source-backed cases. The original records remain in the archive.

- [Curated v3.0 master JSONL](data/curated/v3.0/master.jsonl)
- [v3.0 audit report](data/curated/v3.0/audit-report.md)
- [Record-by-record selection audit CSV](data/curated/v3.0/selection-audit.csv)

The selection audit covers all 350 original records and 97 newly discovered official Reddit URLs. Eighty-eight of the 97 new pages were selected; seven reachable alternates were omitted because a same-campaign case was already represented or the source did not identify one advertiser campaign, and two URLs returned 404.

## Navigate the repository

- [Raw v2.0 export](data/raw/v2.0/reddit_case_studies.json)
- [Historical v2.1 review records](data/review/v2.1/records/)
- [Historical v2.1 master JSONL](data/review/v2.1/master.jsonl)
- [Historical v2.1 audit report](data/review/v2.1/audit-report.md)
- [Historical v2.1 campaign overlap review](data/review/v2.1/campaign-dedup-review.csv)
- [Historical v2.2 source recovery queue](research/recovery/v2.2/recovery_plan.md)
- [Additions, 2026-12-28](data/additions/2026-12-28/reddit_case_studies.json)
- [Official-source additions, 2026-12-30](data/additions/2026-12-30/reddit_case_studies.json)
- [GTM strategies from the 2026-12-28 records](data/additions/2026-12-28/gtm_playbook.md)
- [Data dictionary](docs/data-dictionary.md)
- [Methodology](docs/methodology.md)
- [Changelog](docs/changelog.md)
- [Knowledge graph plan](knowledge-graph/README.md)

## Qualification and evidence

Qualification requires an identifiable campaign, a stated objective or problem, actual Reddit execution, specific tactics or a concrete execution description, and source-reported outcomes or concrete lessons. The v3.0 file keeps source URLs, conflicts, confidence notes, and source-validation status with each record.

The sources report the metrics. Matching a number to page text confirms that the page displays the claim; it does not independently verify the advertiser's measurement. Full source pages are linked rather than copied into the repository. The two unresolved Karmic metric counts and three earlier review cases are not included in v3.0. Historical v2.0/v2.1 files remain preserved as supplied.
