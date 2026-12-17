# Knowledge graph

## Purpose

The planned graph will make documented Reddit campaign evidence searchable across companies, campaigns, audiences, communities, tactics, tools, outcomes, and sources. It is intended to support Flurro GTM research, not to generate unsupported marketing advice.

## Proposed entities

- Company or product
- Campaign
- Industry
- Audience
- Subreddit/community
- Objective
- Strategy, tactic, and execution format
- Tool, agency, or integration
- Metric and outcome
- Source and evidence excerpt

## Proposed relationships

Examples include `COMPANY_RUNS_CAMPAIGN`, `CAMPAIGN_TARGETS_AUDIENCE`, `CAMPAIGN_TARGETS_SUBREDDIT`, `CAMPAIGN_USES_TACTIC`, `CAMPAIGN_USES_TOOL`, `CAMPAIGN_REPORTS_METRIC`, and `CLAIM_SUPPORTED_BY_SOURCE`.

Every entity and relationship should retain a source reference. Preserve source-reported values and conflicts separately from analytical inferences. Do not ingest records as validated graph facts solely because they exist in the candidate dataset.

## Implementation status

Planning only. There is no production graph schema, graph database, qualified graph data, or export in this repository yet. The initial dataset has 157 extracted candidates, 155 in review, 2 rejected, and 0 qualified. Source recovery has not begun. Create graph schema and data exports after source recovery and qualification rules are applied.

