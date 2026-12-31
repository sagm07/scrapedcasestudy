# Collection and validation methodology

## Dataset generations

### v2.0 — supplied extraction

The original 157-record export remains preserved unchanged at `data/raw/v2.0/reddit_case_studies.json`. It contains source references, excerpts, confidence labels, and extracted claims; its excerpts are not complete source captures.

### v2.1 — historical normalized review set

The v2.1 build normalized the 157 raw records when full pages had not yet been retrieved. Its historical status was 155 review, 2 rejected, and 0 qualified. That report describes the v2.1 build and is not the current curated status.

### v2.2 — historical recovery queue

The v2.2 queue ranked 155 review candidates for source retrieval. v3.0 supersedes the queue with a source-based review and the curated master.

### v2.3 — additions

The 2026-12-28 file has 13 candidates; 10 cleared review and 3 remain in review. The 2026-12-30 file contains 180 official Reddit for Business case pages; all 180 are qualified after page retrieval and source-text metric checks.

### v3.0 — curated master

The curated master contains exactly 350 qualified case studies:

| Source group | Records |
|---|---:|
| Legacy cases retained from v2.0 after source review | 72 |
| Qualified additions from 2026-12-28 | 10 |
| Official Reddit pages from 2026-12-30 | 180 |
| Additional official Reddit pages | 88 |
| **Total** | **350** |

A record qualifies when its source material documents:

1. An identifiable company, product, or campaign.
2. A clear objective or problem.
3. Actual Reddit strategy and execution.
4. Specific tactics/tools or a concrete execution description.
5. Reported outcomes, metrics, or concrete lessons.

## Source review and metric checks

- Reviewed all 350 records in the earlier collection and 97 newly discovered official Reddit case URLs; the selection audit records a decision for all 447 records/pages.
- Retrieved 309 distinct source URLs referenced by the earlier collection, plus supporting evidence pages. The original Capcom and Nespresso Reddit case URLs returned 404. Capcom was not carried into v3.0; Nespresso is supported by its fetched AdExchanger interview.
- Of the 97 newly discovered official Reddit URLs, 95 returned a full case page and 2 returned 404. Eighty-eight were added to v3.0. Seven reachable pages were excluded due to a same-campaign record already being present or because the page did not identify one advertiser campaign.
- The 180 official additions contain 437 listed metrics; all 437 values matched the retrieved page text.
- The raw v2.0 export contains 296 listed metric items. 292 matched the retrieved source text exactly, two were supported after display-format normalization (6,500 shown as 6.5k and 1,200,000 shown as 1.2M), and two Karmic counts did not reconcile. Karmic stays outside v3.0.
- Nudge Security is included as a qualitative organic-marketing case. Its official page describes the work and reports follower growth, site traffic, and deeper technical-community engagement without giving a numeric headline metric.
- Noosa and M1 Finance source conflicts remain attached to their records. Claims stay attributed; values are not averaged or silently substituted.

## Deduplication

Shared URLs and same-company records are leads, not proof of duplicates. Campaign identity is compared by product, objective, execution, timing, and outcome. The same Football Manager 26 campaign from two legacy records is represented once by its direct official page. The two Contiki source records were merged as one campaign with corroborating sources.

Other same-company records retained in v3.0 document distinct campaigns, including Department for Transport E10 vs. EV messaging; JCPenney's engaged-video test vs. spoiler ads; Bethesda Max vs. takeover/Redditor Highlights; Lenovo DPA vs. Max/Conversation/CAPI; Oatly's AMA vs. free-form creative; and separate Ad Council education campaigns. Shared source articles covering multiple companies were checked at the campaign level.

## Evidence handling and limits

- Source-reported claims remain separate from analysis.
- Missing values are not inferred; targeting and Reddit's role are not added unless the source states them.
- Conflicts and source confidence remain visible.
- Full source pages are linked, not copied. The repository stores source metadata and short excerpts.
- Source validation confirms that details or metrics appear in the cited page. It does not independently audit advertiser measurement or prove causality.
- Historical records excluded from v3.0 remain in their original files for traceability.
