import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '../../..');
const outputRoot = path.resolve(scriptDir, '..');
const rawPath = path.join(projectRoot, 'outputs', 'v2.0_raw', 'Pasted text.txt');
const legacyMasterPath = path.join(projectRoot, 'master.jsonl');

const rawText = await fs.readFile(rawPath, 'utf8');
const dataset = JSON.parse(rawText);
const legacyRows = (await fs.readFile(legacyMasterPath, 'utf8'))
  .trimEnd().split(/\r?\n/).filter(Boolean).map(line => JSON.parse(line));
const inputs = dataset.records;
const statuses = new Set(['qualified', 'review', 'rejected']);

const asArray = value => value == null ? [] : Array.isArray(value) ? value : [value];
const slug = value => String(value ?? '')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'unknown';
const hasText = value => typeof value === 'string' && value.trim().length > 0;
const hasValue = value => value != null && (typeof value !== 'string' || value.trim() !== '');
const toText = value => typeof value === 'string' ? value : value == null ? '' : JSON.stringify(value);
const normalizeCompany = value => slug(value).replace(/-(inc|llc|ltd|limited|corp|corporation|company|co)$/, '');
const sourceConfidence = record => record.source_confidence ?? 'unknown';

function sourceRefs(record, id) {
  const evidences = asArray(record.source_evidence);
  if (evidences.length) return evidences.map((e, i) => ({
    source_reference: `evidence:${id}-${String(i + 1).padStart(2, '0')}`,
    url: e.url ?? record.content_source_url ?? record.source_url ?? null,
    published: e.published ?? null,
    excerpt: e.excerpt ?? null,
    evidence_type: 'excerpt_from_raw_export',
    full_source_content_saved: false
  }));
  const url = record.content_source_url ?? record.source_url ?? null;
  return [{
    source_reference: `evidence:${id}-01`, url, published: null, excerpt: null,
    evidence_type: 'url_reference_only', full_source_content_saved: false
  }];
}

function extractSubreddits(value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value ?? '');
  return [...new Set([...text.matchAll(/(?:^|[^A-Za-z0-9_])r\/([A-Za-z0-9_]+)/g)].map(m => `r/${m[1]}`))];
}

function sourceCapture(record, id, evidence) {
  const lines = [
    `# Exported evidence excerpt — ${id}`,
    '',
    '> This is an excerpt-only capture of the content available in the v2.0 export. The complete public source page or transcript was not included or fetched. Do not treat this file as a full-source capture or independent verification.',
    '',
    `- Original export record: ${record.case_study_id ?? 'not provided'}`,
    `- Company: ${record.company_name ?? 'not provided'}`,
    `- Campaign: ${record.campaign_name ?? 'not provided'}`,
    `- Source type: ${record.source_type ?? 'not provided'}`,
    `- Source confidence in export: ${sourceConfidence(record)}`,
    `- Reddit role: ${record.reddit_role ?? 'not extracted'}`,
    `- Source URL: ${record.source_url ?? 'not provided'}`,
    `- Content source URL: ${record.content_source_url ?? 'not provided'}`,
    '',
    '## Available excerpts',
    ''
  ];
  for (const [i, e] of evidence.entries()) {
    lines.push(`### Evidence ${i + 1}`, '', `URL: ${e.url ?? 'not provided'}`);
    if (e.published) lines.push(`Published: ${e.published}`);
    lines.push('', e.excerpt || '_No excerpt was included in the raw export._', '');
  }
  lines.push('## Exported campaign details', '');
  for (const [label, value] of [
    ['Objective', record.campaign_objective], ['Target audience', record.target_audience],
    ['Subreddit strategy', record.subreddit_strategy], ['Campaign format', record.campaign_format],
    ['Creative strategy', record.creative_strategy], ['Execution workflow', record.execution_workflow],
    ['Tools used', record.tools_used], ['Attribution method', record.attribution_method],
    ['Key learnings', record.key_learnings], ['Results', record.results]
  ]) if (hasValue(value)) lines.push(`### ${label}`, '', '```json', JSON.stringify(value, null, 2), '```', '');
  if (asArray(record.conflicts).length) {
    lines.push('## Conflicting reports preserved', '', '```json', JSON.stringify(record.conflicts, null, 2), '```', '');
  }
  return lines.join('\n');
}

const rawIdCounts = new Map();
const campaignKeyCounts = new Map();
const sourceUrlCounts = new Map();
const exactLegacyByUrl = new Map(legacyRows.map(r => [r.source_url, r]));
const legacyByCompany = new Map();
for (const r of legacyRows) {
  const key = normalizeCompany(r.company);
  if (!legacyByCompany.has(key)) legacyByCompany.set(key, []);
  legacyByCompany.get(key).push(r);
}
for (const r of inputs) {
  const rawId = r.case_study_id ?? 'no-id';
  rawIdCounts.set(rawId, (rawIdCounts.get(rawId) ?? 0) + 1);
  const key = `${normalizeCompany(r.company_name)}::${slug(r.campaign_name || `unnamed-${rawId}`)}`;
  campaignKeyCounts.set(key, (campaignKeyCounts.get(key) ?? 0) + 1);
  const url = r.source_url ?? '';
  sourceUrlCounts.set(url, (sourceUrlCounts.get(url) ?? 0) + 1);
}

const allRecords = [];
const rejectedReasons = new Map();
const duplicateReviewRows = [];
const sourceTypeCounts = {};
const roleCounts = {};
const confidenceCounts = {};
const completeCandidateCount = { count: 0 };

for (const [index, raw] of inputs.entries()) {
  const id = `reddit-v21-${String(index + 1).padStart(3, '0')}`;
  const companyName = raw.company_name ?? null;
  const campaignName = raw.campaign_name ?? null;
  const sourceReference = `evidence:${id}-01`;
  const evidence = sourceRefs(raw, id);
  const metrics = asArray(raw.results?.reported_metrics).map((metric, i) => ({
    ...metric,
    source_reference: evidence[Math.min(i, evidence.length - 1)]?.source_reference ?? sourceReference,
    independently_verified: false
  }));
  const formats = asArray(raw.campaign_format);
  const executionSteps = asArray(raw.execution_workflow);
  const tactics = [...new Set([
    ...formats.map(toText),
    ...executionSteps.map(toText),
    ...extractSubreddits(raw.subreddit_strategy).map(s => `Targeting ${s}`)
  ].filter(Boolean))];
  const campaignKey = `${normalizeCompany(companyName)}::${slug(campaignName || `unnamed-${raw.case_study_id ?? id}`)}`;
  const rawSourceCount = sourceUrlCounts.get(raw.source_url ?? '') ?? 0;
  const duplicateCampaignCount = campaignKeyCounts.get(campaignKey) ?? 0;
  const companyKey = normalizeCompany(companyName);
  const legacyCompanyMatches = companyKey ? (legacyByCompany.get(companyKey) ?? []) : [];
  const exactLegacyUrlMatch = exactLegacyByUrl.get(raw.source_url) ?? null;
  const legacyMatches = [...new Map([
    ...(exactLegacyUrlMatch ? [exactLegacyUrlMatch] : []), ...legacyCompanyMatches
  ].map(match => [match.case_study_id, match])).values()];
  const anonymized = /undisclosed|anonymous|anonymi[sz]ed|unnamed client/i.test(companyName ?? '');
  const objectivePresent = hasValue(raw.campaign_objective);
  const executionPresent = executionSteps.length > 0 || (formats.length > 0 && (hasValue(raw.creative_strategy) || hasValue(raw.subreddit_strategy)));
  const outcomePresent = metrics.length > 0 || asArray(raw.key_learnings).length > 0 || (raw.results && Object.keys(raw.results).some(k => k !== 'reported_metrics'));
  const evidencePresent = evidence.some(e => hasText(e.url) && hasText(e.excerpt));
  const specificCampaign = hasText(campaignName) && hasText(companyName);
  const contentScreen = specificCampaign && objectivePresent && executionPresent && outcomePresent && evidencePresent;
  if (contentScreen) completeCandidateCount.count++;

  const sourceType = raw.source_type ?? 'unknown';
  const thinMention = sourceType === 'third_party_mention' && !executionPresent && metrics.length === 0 && asArray(raw.key_learnings).length === 0;
  const missingIdentity = !hasText(companyName) && !hasText(campaignName) && !objectivePresent;
  const rejected = thinMention || missingIdentity;
  const qualificationStatus = rejected ? 'rejected' : 'review';
  const qualificationReasons = [];
  if (rejected) qualificationReasons.push(thinMention ? 'Source is categorized as a third-party mention and the exported record lacks concrete Reddit execution or outcomes.' : 'Company, campaign and objective are not identifiable in the export.');
  else {
    if (!contentScreen) qualificationReasons.push('Exported fields and excerpts do not establish every required case-study element.');
    if (raw.scrape_status === 'partially_extracted') qualificationReasons.push('Raw export marks the record partially_extracted.');
    if (!evidence.some(e => hasText(e.excerpt))) qualificationReasons.push('No source excerpt was included.');
    qualificationReasons.push('Full public source content was not included in v2.0; this audit did not fetch it, so the record cannot be promoted to qualified.');
  }
  if (raw.conflicts?.length) qualificationReasons.push('Source conflicts are reported and preserved; they require resolution or explicit acceptance before qualification.');
  if (sourceConfidence(raw) === 'low') qualificationReasons.push('Source confidence is low according to the raw export.');
  if (!raw.reddit_role) qualificationReasons.push('reddit_role is missing from the record; it is left unknown rather than inferred from the summary.');
  if (anonymized) qualificationReasons.push('Company/client is anonymized in the raw export; retained and tagged.');
  if (rawSourceCount > 1) qualificationReasons.push(`The source_url is shared by ${rawSourceCount} export records; campaign-level distinction needs review.`);
  if (duplicateCampaignCount > 1) qualificationReasons.push(`The normalized company and campaign key occurs ${duplicateCampaignCount} times; compare records before merging.`);
  if (legacyMatches.length) qualificationReasons.push(`Potential overlap with ${legacyMatches.length} legacy record(s); this is a review lead, not an automatic duplicate decision.`);

  const evidenceWithRefs = evidence.map((e, i) => ({
    source_reference: `evidence:${id}-${String(i + 1).padStart(2, '0')}`,
    ...e
  }));
  const capturePath = `source_captures/${id}.md`;
  const capture = sourceCapture(raw, id, evidenceWithRefs);
  const companyId = `company:${slug(companyName || `unknown-${id}`)}`;
  const campaignId = `campaign:${campaignKey}`;
  const tacticEntities = tactics.map(tactic => ({
    id: `tactic:${slug(tactic)}`, type: 'tactic', name: tactic, source_reference: sourceReference
  }));
  const entities = [
    { id: companyId, type: 'company', name: companyName || 'Unknown / not extracted', anonymized, source_reference: sourceReference },
    { id: 'platform:reddit', type: 'platform', name: 'Reddit', source_reference: sourceReference },
    ...(hasText(campaignName) ? [{ id: campaignId, type: 'campaign', name: campaignName, source_reference: sourceReference }] : []),
    ...tacticEntities
  ];
  const relationships = hasText(campaignName) ? [
    { subject: companyId, predicate: 'ran', object: campaignId, source_reference: sourceReference },
    { subject: campaignId, predicate: 'used_platform', object: 'platform:reddit', source_reference: sourceReference },
    ...tacticEntities.map(entity => ({ subject: campaignId, predicate: 'used', object: entity.id, source_reference: sourceReference }))
  ] : [];

  const normalized = {
    case_study_id: id,
    source_record_id: raw.case_study_id ?? null,
    title: campaignName || companyName || `Unidentified Reddit case ${id}`,
    company: { name: companyName, stable_id: companyId, anonymized },
    campaign_id: campaignId,
    case_study_type: sourceType,
    campaign_objective: raw.campaign_objective ?? null,
    reddit_role: raw.reddit_role ?? 'unknown_not_extracted',
    target_audience: raw.target_audience ?? null,
    subreddit_strategy: raw.subreddit_strategy ?? null,
    subreddits: extractSubreddits(raw.subreddit_strategy),
    campaign_formats: formats,
    creative_strategy: raw.creative_strategy ?? null,
    execution_steps: executionSteps,
    tactics,
    tools: asArray(raw.tools_used),
    engagement_method: formats,
    reported_metrics: metrics,
    reported_outcomes: asArray(raw.results?.reported_outcomes ?? raw.results?.outcomes),
    source_confidence: sourceConfidence(raw),
    source_confidence_note: raw.source_confidence_note ?? null,
    attribution_method: raw.attribution_method ?? null,
    key_learnings: asArray(raw.key_learnings),
    source_url: raw.source_url ?? null,
    content_source_url: raw.content_source_url ?? null,
    source_type: sourceType,
    source_evidence: evidenceWithRefs,
    source_capture_path: capturePath,
    source_capture_type: 'excerpt_only_from_v2.0_export',
    full_source_content_saved: false,
    source_validation_status: 'not_independently_verified_no_full_source_in_export',
    conflicts: asArray(raw.conflicts),
    related_campaigns: asArray(raw.additional_campaigns),
    raw_fields_not_found: asArray(raw.fields_not_found),
    raw_fields_not_extracted: asArray(raw.fields_not_extracted),
    content_screen: contentScreen ? 'all_core_fields_present_in_export_excerpt' : 'one_or_more_core_fields_not_established',
    qualification_status: qualificationStatus,
    qualification_reasons: qualificationReasons,
    duplicate_review: {
      normalized_company_campaign_key: campaignKey,
      same_key_record_count: duplicateCampaignCount,
      same_source_url_record_count: rawSourceCount,
      legacy_overlap_candidates: legacyMatches.map(match => ({
        case_study_id: match.case_study_id, title: match.title, company: match.company, source_url: match.source_url
      })),
      decision: 'review_without_automatic_merge'
    },
    entities,
    relationships,
    provenance: {
      raw_export_path: 'outputs/v2.0_raw/Pasted text.txt',
      raw_export_record_id: raw.case_study_id ?? null,
      evidence_references: evidenceWithRefs.map(e => e.source_reference),
      raw_export_source_confidence: sourceConfidence(raw),
      analytical_inferences: [],
      fetched_in_this_audit: false
    },
    processing_status: 'normalized_v2.1_reviewed_from_export_only',
    raw_export_record: raw
  };

  if (!statuses.has(normalized.qualification_status)) throw new Error(`Invalid status for ${id}`);
  allRecords.push(normalized);
  await fs.writeFile(path.join(outputRoot, 'records', `${id}.json`), `${JSON.stringify(normalized, null, 2)}\n`, 'utf8');
  await fs.writeFile(path.join(outputRoot, capturePath), capture, 'utf8');
  if (rawSourceCount > 1 || duplicateCampaignCount > 1 || legacyMatches.length) duplicateReviewRows.push({
    case_study_id: id, source_record_id: raw.case_study_id, company: companyName, campaign_name: campaignName,
    source_url: raw.source_url ?? '', same_url_records: rawSourceCount, same_company_campaign_records: duplicateCampaignCount,
    legacy_candidates: legacyMatches.map(m => `${m.case_study_id}: ${m.title}`).join(' | '),
    dedup_decision: 'Review candidate; preserve until campaign identity is confirmed.'
  });
  sourceTypeCounts[sourceType] = (sourceTypeCounts[sourceType] ?? 0) + 1;
  const role = raw.reddit_role ?? 'missing';
  roleCounts[role] = (roleCounts[role] ?? 0) + 1;
  const confidence = sourceConfidence(raw);
  confidenceCounts[confidence] = (confidenceCounts[confidence] ?? 0) + 1;
}

const qualified = allRecords.filter(r => r.qualification_status === 'qualified');
const review = allRecords.filter(r => r.qualification_status === 'review');
const rejected = allRecords.filter(r => r.qualification_status === 'rejected');
const jsonl = rows => rows.map(row => JSON.stringify(row)).join('\n') + (rows.length ? '\n' : '');
await fs.writeFile(path.join(outputRoot, 'master.jsonl'), jsonl(allRecords), 'utf8');
await fs.writeFile(path.join(outputRoot, 'qualified.jsonl'), jsonl(qualified), 'utf8');
await fs.writeFile(path.join(outputRoot, 'review.jsonl'), jsonl(review), 'utf8');
await fs.writeFile(path.join(outputRoot, 'rejected.jsonl'), jsonl(rejected), 'utf8');
await fs.writeFile(path.join(outputRoot, 'campaign-dedup-review.csv'), [
  'case_study_id,source_record_id,company,campaign_name,source_url,same_url_records,same_company_campaign_records,legacy_candidates,dedup_decision',
  ...duplicateReviewRows.map(row => [row.case_study_id,row.source_record_id,row.company,row.campaign_name,row.source_url,row.same_url_records,row.same_company_campaign_records,row.legacy_candidates,row.dedup_decision].map(value => `"${String(value ?? '').replaceAll('"', '""')}"`).join(','))
].join('\n') + '\n', 'utf8');

const fileSummary = {
  input_record_count: inputs.length,
  output_record_count: allRecords.length,
  qualification_status: { qualified: qualified.length, review: review.length, rejected: rejected.length },
  content_screen_candidates: completeCandidateCount.count,
  full_source_pages_saved: 0,
  source_capture_files: allRecords.length,
  capture_kind: 'exported evidence excerpts only; not full pages',
  source_types: sourceTypeCounts,
  source_confidence: confidenceCounts,
  reddit_role: roleCounts,
  exact_source_url_groups: [...sourceUrlCounts.values()].filter(count => count > 1).length,
  records_in_shared_source_url_groups: [...sourceUrlCounts.values()].filter(count => count > 1).reduce((sum, count) => sum + count, 0),
  repeated_company_campaign_keys: [...campaignKeyCounts.values()].filter(count => count > 1).length,
  records_with_legacy_overlap_candidates: duplicateReviewRows.filter(row => row.legacy_candidates).length,
  records_with_reported_metrics: allRecords.filter(r => r.reported_metrics.length).length,
  records_with_conflicts: allRecords.filter(r => r.conflicts.length).length,
  records_anonymized: allRecords.filter(r => r.company.anonymized).length,
  created_at_utc: new Date().toISOString(),
  scraping_performed: false
};

const audit = `# Reddit campaign case-study dataset v2.1 — audit report\n\n` +
  `## Scope\n\nThis is a quality-preparation build from the untouched v2.0 export. No web pages were fetched in this phase. The raw export contains structured extraction and source excerpts, but not complete source pages. Therefore no record is promoted to \`qualified\` for the formal knowledge base.\n\n` +
  `## Counts\n\n- Input records: ${inputs.length}\n- Output records: ${allRecords.length}\n- Qualified: ${qualified.length}\n- Review: ${review.length}\n- Rejected: ${rejected.length}\n- Records containing reported metrics: ${fileSummary.records_with_reported_metrics}\n- Records with unresolved conflict entries: ${fileSummary.records_with_conflicts}\n- Records with anonymized company/client: ${fileSummary.records_anonymized}\n- Records with complete core fields in the exported record: ${completeCandidateCount.count}\n- Full source pages captured and validated in this phase: 0\n\n` +
  `## v2.0 summary reconciliation\n\nThe export summary claims Reddit was the primary channel for 142 records. Record-level fields show ${roleCounts.primary ?? 0} \`primary\`, ${roleCounts.one_channel ?? 0} \`one_channel\`, and ${roleCounts.missing ?? 0} missing roles. The 142 figure is not supported by the record-level role fields; the v2.1 records preserve missing roles as \`unknown_not_extracted\` rather than infer them.\n\n` +
  `## Duplicate and overlap findings\n\nThere are ${fileSummary.exact_source_url_groups} repeated source-URL groups covering ${fileSummary.records_in_shared_source_url_groups} records. Shared URLs are not automatically treated as duplicate campaigns; they are in \`campaign-dedup-review.csv\`. ${fileSummary.repeated_company_campaign_keys} exact normalized company/campaign keys recur in the export. ${fileSummary.records_with_legacy_overlap_candidates} records have possible overlaps with the legacy 250-record collection; these are review leads, not automatic merges.\n\n` +
  `## Qualification rules\n\n- \`qualified\`: requires complete source content and source validation. None meet this condition because v2.0 contains excerpts only and this phase did not fetch sources.\n- \`review\`: retained candidates whose source evidence, extraction completeness, source confidence, conflicts, anonymization, Reddit role, or campaign-level identity needs further review.\n- \`rejected\`: only clear third-party mentions with no concrete execution or outcome evidence, or records with no identifiable campaign/company/objective in the supplied export. Rejection applies to the formal case-study set; the raw record remains preserved.\n\nThe content screen measures only what is present in the export. The export convention explicitly says missing/not-extracted fields do not prove the source lacked that information.\n\n` +
  `## Evidence limitations\n\nEach Markdown file in \`source_captures/\` is an excerpt-only evidence capture generated from the raw export. It is not the underlying article, interview, award entry, or transcript. Metrics remain source-reported, conflicts are preserved, and no independent verification is claimed.\n`;
await fs.writeFile(path.join(outputRoot, 'audit-report.md'), audit, 'utf8');
await fs.writeFile(path.join(outputRoot, 'progress.json'), `${JSON.stringify(fileSummary, null, 2)}\n`, 'utf8');
await fs.writeFile(path.join(outputRoot, 'schema.json'), `${JSON.stringify({
  dataset_name: dataset.dataset_name, version: '2.1', required_fields: Object.keys(allRecords[0] ?? {}),
  qualification_status_values: ['qualified', 'review', 'rejected'],
  conventions: { null: 'not available in export', empty_array: 'no values extracted', evidence: 'all metrics/entities/relationships cite source_reference', source_capture: 'excerpt only unless full_source_content_saved is true' }
}, null, 2)}\n`, 'utf8');

const manifest = allRecords.map(r => ({
  case_study_id: r.case_study_id, source_record_id: r.source_record_id,
  source_url: r.source_url, source_capture_path: r.source_capture_path,
  record_path: `records/${r.case_study_id}.json`,
  qualification_status: r.qualification_status, source_capture_type: r.source_capture_type
}));
await fs.writeFile(path.join(outputRoot, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

const indexLines = ['# v2.1 searchable index', '', `Records: ${allRecords.length}; qualified: ${qualified.length}; review: ${review.length}; rejected: ${rejected.length}.`, '', ...allRecords.map(r => `- [${r.case_study_id}](records/${r.case_study_id}.json) — **${r.company.name ?? 'Unknown company'}** — ${r.title} — ${r.qualification_status}; source: ${r.content_source_url ?? r.source_url ?? 'not provided'}`)];
await fs.writeFile(path.join(outputRoot, 'INDEX.md'), indexLines.join('\n') + '\n', 'utf8');

// Read back every record and capture before marking the build complete.
for (const record of allRecords) {
  const saved = JSON.parse(await fs.readFile(path.join(outputRoot, 'records', `${record.case_study_id}.json`), 'utf8'));
  const capture = await fs.readFile(path.join(outputRoot, saved.source_capture_path), 'utf8');
  if (saved.case_study_id !== record.case_study_id || !capture.includes('excerpt-only capture') || !saved.source_evidence.every(e => e.source_reference)) {
    throw new Error(`Read-back validation failed for ${record.case_study_id}`);
  }
}
const masterReadback = (await fs.readFile(path.join(outputRoot, 'master.jsonl'), 'utf8')).trimEnd().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const manifestReadback = JSON.parse(await fs.readFile(path.join(outputRoot, 'manifest.json'), 'utf8'));
if (masterReadback.length !== inputs.length || manifestReadback.length !== inputs.length || new Set(masterReadback.map(r => r.case_study_id)).size !== inputs.length) {
  throw new Error('Master/manifest integrity validation failed');
}
console.log(JSON.stringify(fileSummary, null, 2));

