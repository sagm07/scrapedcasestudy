# Data dictionary

This guide describes the normalized v2.1 record schema in `data/review/v2.1/schema.json`. Field names are preserved as implemented; missing source information is not filled by inference.

## Dated additions

Files under `data/additions/YYYY-MM-DD/` are standalone source-backed record batches and are not automatically merged into the v2.1 master. The 2026-12-30 batch records official Reddit advertiser pages. `campaign_objective_basis` distinguishes a source-stated objective, a paraphrase of a source-stated problem or goal, and an analytical summary derived from source metrics. Each reported metric has a source reference and an `independently_verified` flag. `duplicate_review` captures same-company and alternate-source overlap leads without merging records automatically. Full source pages are linked but not copied into that batch.

## Identity and classification

| Field | Meaning |
|---|---|
| `case_study_id` | Stable v2.1 record ID. Do not renumber. |
| `source_record_id` | ID carried by the original v2.0 record. |
| `title`, `company`, `campaign_id` | Display title, company object (including stable ID/anonymization flag), and campaign identity key. |
| `case_study_type`, `source_type` | Export's source/case classification. These describe the source format, not qualification. |
| `qualification_status` | `qualified`, `review`, or `rejected` in the formal set. |
| `qualification_reasons`, `content_screen`, `processing_status` | Review state and recorded reasons. |
| `reddit_role` | Explicit role when extracted; `unknown_not_extracted` means no role was available in the export. |

## Campaign information

`campaign_objective`, `target_audience`, `subreddit_strategy`, `subreddits`, `campaign_formats`, `creative_strategy`, `execution_steps`, `tactics`, `tools`, `engagement_method`, and `key_learnings` hold extracted campaign details. Empty arrays mean no values were extracted; they do not prove the source page had no such information.

## Outcomes and evidence

| Field | Meaning |
|---|---|
| `reported_metrics` | Source-reported measurements with their source reference and verification flag. |
| `reported_outcomes` | Narrative outcomes where extracted. |
| `attribution_method` | Measurement or attribution description if available. |
| `conflicts` | Conflicting source claims retained for resolution, not silently reconciled. |
| `source_url`, `content_source_url`, `source_evidence` | Original/source and supporting URLs plus exported evidence snippets. |
| `source_confidence`, `source_confidence_note` | Export's source assessment and explanation; not an independent audit result. |
| `provenance` | Raw export linkage, evidence references, and whether a fetch occurred. |
| `source_capture_path`, `source_capture_type`, `full_source_content_saved` | Local excerpt capture path and whether complete source content was actually saved. |

## Entity graph fields

`entities` and `relationships` contain stable IDs and source references for extracted graph assertions. They are not a substitute for source validation. `related_campaigns` and `duplicate_review` store overlap leads; these do not authorize merging campaigns.

## Null and empty-value conventions

- `null`: value unavailable in the export.
- `[]`: no values extracted into that list.
- `raw_fields_not_found`: the extractor recorded the field as not found.
- `raw_fields_not_extracted`: the field was not extracted; absence is not proof the source lacks the information.
- A numeric metric is source-reported unless independent verification is explicitly documented. Preserve its unit, comparison, and source reference.

The v2.0 raw export remains the authority for what was supplied in the scrape export. v2.1 is a normalized review layer, not a replacement source.

