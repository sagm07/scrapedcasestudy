# Reddit campaign case-study dataset v2.1 — audit report

## Scope

This is a quality-preparation build from the untouched v2.0 export. No web pages were fetched in this phase. The raw export contains structured extraction and source excerpts, but not complete source pages. Therefore no record is promoted to `qualified` for the formal knowledge base.

## Counts

- Input records: 157
- Output records: 157
- Qualified: 0
- Review: 155
- Rejected: 2
- Records containing reported metrics: 132
- Records with unresolved conflict entries: 2
- Records with anonymized company/client: 33
- Records with complete core fields in the exported record: 15
- Full source pages captured and validated in this phase: 0

## v2.0 summary reconciliation

The export summary claims Reddit was the primary channel for 142 records. Record-level fields show 112 `primary`, 15 `one_channel`, and 30 missing roles. The 142 figure is not supported by the record-level role fields; the v2.1 records preserve missing roles as `unknown_not_extracted` rather than infer them.

## Duplicate and overlap findings

There are 15 repeated source-URL groups covering 56 records. Shared URLs are not automatically treated as duplicate campaigns; they are in `campaign-dedup-review.csv`. 0 exact normalized company/campaign keys recur in the export. 53 records have possible overlaps with the legacy 250-record collection; these are review leads, not automatic merges.

## Qualification rules

- `qualified`: requires complete source content and source validation. None meet this condition because v2.0 contains excerpts only and this phase did not fetch sources.
- `review`: retained candidates whose source evidence, extraction completeness, source confidence, conflicts, anonymization, Reddit role, or campaign-level identity needs further review.
- `rejected`: only clear third-party mentions with no concrete execution or outcome evidence, or records with no identifiable campaign/company/objective in the supplied export. Rejection applies to the formal case-study set; the raw record remains preserved.

The content screen measures only what is present in the export. The export convention explicitly says missing/not-extracted fields do not prove the source lacked that information.

## Evidence limitations

Each Markdown file in `source_captures/` is an excerpt-only evidence capture generated from the raw export. It is not the underlying article, interview, award entry, or transcript. Metrics remain source-reported, conflicts are preserved, and no independent verification is claimed.

