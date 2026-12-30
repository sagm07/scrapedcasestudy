# Collection and validation methodology

## Dataset stages

### v2.0 — raw extraction

The supplied export contains 157 records, source URLs, extraction fields, excerpts, confidence labels, and some reported metrics. It is preserved byte-for-byte at `data/raw/v2.0/reddit_case_studies.json`. Its excerpts are not complete source captures.

### v2.1 — normalized review set

The v2.1 build retains the original export record in each normalized record and assigns stable v2.1 IDs. It preserves source URLs, excerpts, reported metrics, confidence, conflicts, and provenance. Each Markdown capture is explicitly excerpt-only. It contains 155 review records, 2 rejected records, and 0 qualified records. No pages were independently fetched during that build.

### v2.2 — recovery queue

All 155 review candidates were ranked for source recovery. Thirty were selected using source credibility, campaign detail, explicit Reddit role, measurable outcomes, original-source availability, and GTM usefulness. The score is a triage heuristic, not a quality certification. No retrieval has yet been performed and no record has been promoted.

### v2.3 — official-source additions

The 2026-12-30 addition contains 180 unique Reddit-hosted advertiser case pages. Exact source-URL overlaps with v2.0 and the 2026-12-28 additions were excluded. Twelve likely same-campaign entries and two unavailable URLs were replaced with other official pages. 171 records meet the qualification bar and 9 remain in review. Source pages were retrieved, but full page copies are not stored in the repository; each record links to its source. Same-company and alternate-campaign overlaps are flagged for review rather than automatically merged. Metrics and outcomes remain Reddit/client reported and were not independently audited.

## Qualification bar

A record can be qualified only when source material documents:

1. An identifiable company, product, or campaign.
2. A clear objective or problem.
3. Actual Reddit strategy and execution.
4. Specific tactics/tools or a concrete execution description.
5. Reported outcomes, metrics, or concrete lessons.

Generic guides, listicles, service pages, thin testimonials, duplicates, tool promotions, and sources that only mention Reddit do not qualify by themselves.

## Evidence handling

- Preserve source-reported claims separately from analytical inference.
- Keep conflicting figures and their source URLs; do not average or select a value without evidence.
- Do not infer missing fields, subreddit targeting, Reddit's channel role, or causality.
- Treat low confidence and anonymization as review metadata, not automatic rejection.
- Treat shared source URLs and same-company records as overlap leads. Compare campaign identity, dates, objective, execution, and outcomes before deciding whether records duplicate each other.
- Capture original source content and provenance only when retrieved with permitted access. Record retrieval status, time, and source reference.

## Known limitations

The record-level Reddit role count is 112 `primary`, 15 `one_channel`, and 30 missing, while the v2.0 summary reports 142 primary. The record fields do not support the summary number, so the discrepancy remains unresolved. Metrics are source-reported and not independently verified by v2.1. See [the audit report](../data/review/v2.1/audit-report.md) and [recovery plan](../research/recovery/v2.2/recovery_plan.md).

