# Flurro: Reddit Marketing Case Study Knowledge Base

A structured research dataset of Reddit marketing campaigns, strategies, tools, execution methods, and reported outcomes. Built to support Flurro's GTM intelligence layer and the development of a campaign knowledge graph.

## Overview

This project collects and structures Reddit marketing case studies from publicly available sources, including agency case studies, award entries, third-party reports, marketing publications, and campaign summaries.

The objective is to move beyond basic social listening and build an intelligence layer that helps answer:

- Which Reddit marketing strategies work for different industries?
- How do companies identify and engage relevant communities?
- Which campaign formats and execution methods are being used?
- What tools, agencies, and integrations support these campaigns?
- What results have campaigns reported?
- Which strategies can be adapted for future GTM campaigns?

## Current Dataset

| Metric | Current status |
|---|---:|
| Candidate records collected | 157 |
| Records with reported metrics | 132 |
| Records marked for review | 155 |
| Records rejected | 2 |
| Records qualified | 0 |
| Target collection size | 250 |

**Important:** These are collected candidate records, not 157 fully verified case studies. The current dataset is partially extracted. Reported metrics and campaign claims retain their original source context and should not be treated as independently verified.

## Dataset Composition

### Source types

The dataset includes:

- Agency case studies
- Award entries
- Third-party campaign summaries
- Third-party mentions
- Trade press and official releases
- First-person marketing blogs

### Campaign categories

Records may cover:

- Paid Reddit advertising
- Organic community marketing
- AMAs and founder engagement
- Reddit-native creative campaigns
- Audience and contextual targeting
- Multi-channel marketing campaigns
- Conversion tracking and attribution
- Brand awareness and product launches

Reddit's role is recorded separately to distinguish Reddit-primary campaigns from campaigns where Reddit was one of several marketing channels.

## Data Structure

Each campaign record is designed to capture the following information:

| Field | Description |
|---|---|
| Record ID | Unique campaign identifier |
| Company | Brand or organisation |
| Campaign | Campaign name or description |
| Industry | Company's industry |
| Objective | Marketing goal |
| Reddit role | Primary channel or one of multiple channels |
| Strategy | Campaign approach |
| Execution | How the campaign was implemented |
| Audience | Target audience and community information |
| Tools | Platforms, agencies and integrations |
| Metrics | Source-reported performance results |
| Attribution | Measurement and attribution methods |
| Source URL | Original supporting source |
| Source type | Type of evidence |
| Confidence | Assessment of source reliability |
| Scrape status | Extraction completeness |
| Review status | Qualification and review progress |

Missing values are intentionally retained as null rather than inferred.

## Research and Validation Methodology

The project follows a staged research process:

**1. Candidate Collection**
- Discover relevant Reddit marketing campaigns.
- Collect source URLs and available campaign information.
- Assign unique record IDs.

**2. Structured Extraction**
- Extract campaign details into a consistent JSON structure.
- Preserve original metrics and source information.
- Capture missing fields without inventing values.

**3. Source Recovery**
- Retrieve complete original source material.
- Recover information not available in initial excerpts.
- Preserve evidence and provenance.

**4. Validation**
- Review campaign authenticity and source credibility.
- Check campaign overlaps and duplicates.
- Distinguish operator-reported claims from independently supported evidence.
- Assign qualification status.

**5. Knowledge Graph Construction**
- Convert qualified campaign information into entities and relationships.
- Connect companies, industries, audiences, strategies, tools, campaigns and outcomes.
- Preserve links to source evidence.

## Data Quality Principles

The project follows these principles:

1. No fabricated metrics or campaign details.
2. No inferred tools, budgets, audiences or attribution methods.
3. Source-reported claims must remain distinguishable from independently verified findings.
4. Multi-channel campaign results must not automatically be attributed to Reddit.
5. Duplicate campaigns must be identified without incorrectly merging distinct campaigns.
6. Every extracted claim should retain its source provenance.
7. Incomplete records must remain labelled as incomplete.

## Knowledge Graph: Intended Structure

The dataset will support a graph connecting the following entities:

- **Company:** Organisation running the campaign.
- **Campaign:** Specific marketing initiative.
- **Industry:** Business category.
- **Audience:** Target customer segment.
- **Community:** Relevant subreddit or online community.
- **Strategy:** Marketing approach.
- **Execution:** Campaign activities and creative formats.
- **Tool:** Software, platform or integration.
- **Metric:** Reported campaign outcome.
- **Source:** Supporting evidence.

Example relationship flow:

```text
Company → Runs → Campaign → Uses → Strategy

Campaign → Targets → Audience

Campaign → Uses → Tool

Campaign → Reports → Metric

Campaign → Supported By → Source
```

These relationships are intended to support evidence-backed campaign analysis and retrieval.

## Repository Organisation

Suggested project structure:

```text
flurro-reddit-knowledge-base/
│
├── README.md
├── data/
│   ├── raw/
│   │   └── v2.0/
│   ├── review/
│   │   └── v2.1/
│   └── qualified/
├── sources/
│   ├── markdown/
│   └── recovered/
├── manifests/
│   └── manifest.json
├── audits/
│   └── audit-report.md
├── scripts/
├── knowledge_graph/
└── docs/
    ├── schema.md
    └── methodology.md
```

The actual repository structure should reflect the files committed to GitHub. Raw exports and earlier versions should be preserved rather than overwritten.

## Roadmap

| Phase | Objective | Status |
|---|---|---|
| v2.0 | Initial candidate collection | Complete |
| v2.1 | Review set, manifest and audit | Complete |
| v2.2 | Source recovery and evidence validation | Planned |
| v2.3 | Qualified campaign dataset | Planned |
| v2.4 | Expansion toward 250 qualified campaigns | Planned |
| v3.0 | Searchable knowledge base and knowledge graph | Planned |

## Intended Use in Flurro

The long-term goal is to use this dataset as a foundation for Flurro's GTM intelligence system.

Potential capabilities include:

- Industry-specific Reddit campaign recommendations.
- Strategy discovery based on historical campaigns.
- Comparison of paid and organic campaign approaches.
- Tool-stack recommendations.
- Campaign performance and attribution analysis.
- Evidence-backed GTM playbooks.
- Retrieval of relevant campaign examples for a given ICP or marketing objective.

The focus is not simply collecting successful campaigns. It is understanding **what was done, why it was done, how it was executed, what results were reported, and whether the approach can be reproduced.**

## Disclaimer

This is an evolving research dataset. Campaign information and performance metrics are sourced from publicly available materials and may represent self-reported or third-party claims. Inclusion in the candidate dataset does not constitute independent verification or endorsement.

**Project:** Flurro GTM Intelligence  
**Dataset:** Reddit Marketing Case Studies  
**Current version:** v2.1  
**Current candidate records:** 157
