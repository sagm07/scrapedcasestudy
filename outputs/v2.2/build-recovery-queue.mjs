import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(dir, '..', 'v2.1');
const out = dir;
const readJson = async p => JSON.parse(await fs.readFile(p, 'utf8'));
const master = (await fs.readFile(path.join(root, 'master.jsonl'), 'utf8')).trim().split(/\r?\n/).map(JSON.parse);
const manifest = await readJson(path.join(root, 'manifest.json'));
const audit = await fs.readFile(path.join(root, 'audit-report.md'), 'utf8');
const dedupText = await fs.readFile(path.join(root, 'campaign-dedup-review.csv'), 'utf8');
const parseCsv = text => {
  const rows=[]; let row=[], cell='', quoted=false;
  for (let i=0;i<text.length;i++) { const c=text[i]; if (quoted) { if(c==='"'&&text[i+1]==='"'){cell+='"';i++;} else if(c==='"') quoted=false; else cell+=c; } else if(c==='"') quoted=true; else if(c===','){row.push(cell);cell='';} else if(c==='\n'){row.push(cell.replace(/\r$/,''));rows.push(row);row=[];cell='';} else cell+=c; }
  if(cell||row.length){row.push(cell.replace(/\r$/,''));rows.push(row);} const [h,...data]=rows; return data.filter(r=>r.length>1).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]??''])));
};
const dedup = parseCsv(dedupText);
const captures = new Map();
const records=[];
for (let i=0;i<manifest.length;i++) {
  const entry=manifest[i];
  const rec=await readJson(path.join(root, entry.record_path));
  const cap=await fs.readFile(path.join(root, entry.source_capture_path),'utf8');
  captures.set(rec.case_study_id,cap);
  if (JSON.stringify(rec)!==JSON.stringify(master[i])) throw new Error(`Master/individual mismatch ${entry.case_study_id}`);
  records.push(rec);
}
if(records.length!==157 || master.length!==157 || manifest.length!==157) throw new Error('Unexpected record/manifest row counts');
const dedupById=new Map(dedup.map(x=>[x.case_study_id,x]));
const fields = r => {
  const raw=r.raw_export_record??{};
  return {
    objective:r.campaign_objective, audience:r.target_audience, subreddit_strategy:r.subreddit_strategy,
    subreddits:r.subreddits, formats:r.campaign_formats, creative:r.creative_strategy,
    execution:r.execution_steps, tactics:r.tactics, tools:r.tools, attribution:r.attribution_method,
    learnings:r.key_learnings, outcomes:r.reported_outcomes, metrics:r.reported_metrics,
    raw_missing:[...(raw.fields_not_found??[]),...(raw.fields_not_extracted??[])]
  };
};
const has = v => v!==null && v!==undefined && !(typeof v==='string'&&!v.trim()) && !(Array.isArray(v)&&!v.length);
const text = v => typeof v==='string'?v:(v==null?'':JSON.stringify(v));
const recCompany = r => typeof r.company==='string'?r.company:r.company?.name??'Anonymous/unknown';
const recCampaign = r => {
  const raw=r.raw_export_record??{};
  return raw.campaign_name ?? raw.campaign ?? (r.title && r.title!==recCompany(r)?r.title:'Campaign not named in export');
};
const sourceTypeCred = r => ({
  agency_case_study:4, first_person_or_marketing_blog:4, trade_press_or_official_release:4,
  award_entry:3, third_party_summary:2, third_party_mention:1
}[r.source_type]??1);
const completeness = r => {
  const f=fields(r); return [f.objective,f.audience,f.subreddit_strategy,f.formats,f.creative,f.execution,f.tactics,f.tools,f.attribution,f.learnings].filter(has).length;
};
function score(r) {
  const f=fields(r); const confidence={high:5,medium:3,low:1}[r.source_confidence]??0;
  const credibility=Math.min(5,confidence + (sourceTypeCred(r)>=4?1:0));
  const detail=completeness(r);
  const role=r.reddit_role==='primary'?5:r.reddit_role==='one_channel'?3:0;
  const metrics=(f.metrics?.length??0)+(f.outcomes?.length??0);
  const sourceAvail=(r.source_url?1:0)+(r.content_source_url?2:0)+(r.source_evidence?.some(e=>e.excerpt)?1:0);
  const usefulness=(has(f.objective)?1:0)+(has(f.audience)?1:0)+(has(f.execution)?2:0)+(has(f.formats)?1:0)+(metrics?1:0)+(has(f.attribution)?1:0);
  const total=credibility*3+detail*2+role*2+Math.min(metrics,5)*2+sourceAvail*2+usefulness*2;
  return {total, components:{source_credibility:credibility,campaign_specific_detail:detail,reddit_role:role,measurable_outcomes:Math.min(metrics,5),original_source_availability:sourceAvail,gtm_usefulness:usefulness}};
}
function missing(r) {
  const f=fields(r), out=[];
  const map=[['campaign_objective',f.objective],['target_audience',f.audience],['subreddit_strategy',f.subreddit_strategy],['subreddits',f.subreddits],['campaign_formats',f.formats],['creative_strategy',f.creative],['execution_steps',f.execution],['tactics',f.tactics],['tools',f.tools],['attribution_method',f.attribution],['key_learnings',f.learnings],['reported_outcomes',f.outcomes],['reported_metrics',f.metrics]];
  for(const [k,v] of map) if(!has(v)) out.push(k);
  for(const k of f.raw_missing) if(!out.includes(k)) out.push(k);
  if(r.reddit_role==='unknown_not_extracted') out.push('reddit_role (verify channel role from source)');
  if(!r.source_evidence?.some(e=>e.excerpt)) out.push('campaign-specific source excerpt');
  return [...new Set(out)];
}
function why(r) {
  const f=fields(r), reasons=[];
  if(r.source_confidence==='high'||sourceTypeCred(r)>=4) reasons.push(`relatively strong source class (${r.source_type}; ${r.source_confidence} confidence)`);
  if(r.source_confidence==='medium') reasons.push('medium-confidence candidate with enough evidence to prioritize verification');
  if((f.execution?.length??0)>0||has(f.creative)) reasons.push('export contains concrete execution or creative details');
  if((f.metrics?.length??0)>0||(f.outcomes?.length??0)>0) reasons.push('source-reported outcome(s) are present and can be checked against originals');
  if(has(f.objective)) reasons.push('objective is stated, enabling campaign-to-GTM mapping');
  if(r.content_source_url) reasons.push('a supporting article/source URL is already identified for retrieval');
  if(r.conflicts?.length) reasons.push('conflicting claims require resolution before downstream use');
  return reasons.length?reasons.join('; '):'Potentially useful campaign lead; retrieval should establish execution, Reddit role, and outcomes before use.';
}
function verify(r) {
  const asks=[];
  if(r.campaign_objective) asks.push(`Confirm stated objective: ${text(r.campaign_objective)}`); else asks.push('Identify the documented campaign objective, if stated.');
  if(r.reddit_role==='unknown_not_extracted') asks.push('Verify whether Reddit was primary, one channel among several, or only an element of the campaign.');
  asks.push('Verify campaign dates, audience/subreddit targeting, ad or organic formats, and execution steps exactly as reported.');
  if(r.reported_metrics?.length) asks.push('Verify each reported metric, value, unit, comparison/benchmark, measurement period, and attribution method; preserve any conflicting values.'); else asks.push('Determine whether the source reports outcomes or lessons; do not infer metrics if absent.');
  if(r.tools?.length===0) asks.push('Check whether named tools, integrations, or measurement methods are documented.');
  asks.push('Confirm whether this is a distinct campaign from same-company and shared-URL records.');
  return asks;
}
const review=records.filter(r=>r.qualification_status==='review').map(r=>({r,s:score(r)}));
review.sort((a,b)=>b.s.total-a.s.total||a.r.case_study_id.localeCompare(b.r.case_study_id));
const selected=review.slice(0,30);
const queue=selected.map(({r,s},i)=>{
  const d=dedupById.get(r.case_study_id)??{};
  return {
    priority_rank:i+1, priority_score:s.total, ranking_components:s.components,
    case_study_id:r.case_study_id, company:recCompany(r), campaign:recCampaign(r), title:r.title,
    original_source_url:r.source_url??null, supporting_content_source_url:r.content_source_url??null,
    additional_source_urls:[...new Set((r.source_evidence??[]).map(e=>e.url).filter(Boolean))],
    source_type:r.source_type, source_confidence:r.source_confidence, source_confidence_note:r.source_confidence_note??null,
    reddit_role:r.reddit_role, existing_reported_metrics:r.reported_metrics??[], known_conflicts:r.conflicts??[],
    missing_information:missing(r), why_recovery_priority:why(r), exact_information_to_verify:verify(r),
    overlap_review:{same_source_url_records:d.same_url_records??null,same_company_campaign_records:d.same_company_campaign_records??null,legacy_candidates:d.legacy_candidates??'',dedup_decision:d.dedup_decision??null},
    excerpts:(r.source_evidence??[]).map(e=>({url:e.url??null,published:e.published??null,excerpt:e.excerpt??null,source_reference:e.source_reference??null})),
    provenance:r.provenance, qualification_status:r.qualification_status
  };
});
const dupUrlGroups=new Map(); for(const r of records){const a=dupUrlGroups.get(r.source_url)||[]; a.push(r.case_study_id); dupUrlGroups.set(r.source_url,a);}
const overlapping=dedup.filter(d=>Number(d.same_url_records)>1||Number(d.same_company_campaign_records)>1||d.legacy_candidates);
const missingCounts={}; for(const r of review) for(const m of missing(r.r)) missingCounts[m]=(missingCounts[m]||0)+1;
const csvEscape=v=>'"'+String(v??'').replaceAll('"','""')+'"';
const csvRows=[['priority_rank','priority_score','case_study_id','company','campaign','original_source_url','supporting_content_source_url','source_type','source_confidence','reddit_role','missing_information','known_conflicts','why_recovery_priority','exact_information_to_verify','overlap_review']];
for(const q of queue) csvRows.push([q.priority_rank,q.priority_score,q.case_study_id,q.company,q.campaign,q.original_source_url,q.supporting_content_source_url,q.source_type,q.source_confidence,q.reddit_role,q.missing_information.join('; '),q.known_conflicts.map(x=>x.note??JSON.stringify(x)).join(' | '),q.why_recovery_priority,q.exact_information_to_verify.join(' | '),JSON.stringify(q.overlap_review)]);
const csv=csvRows.map(row=>row.map(csvEscape).join(',')).join('\r\n')+'\r\n';
const status={dataset:'Reddit Case Study v2.2 Source Recovery Queue',created_at:new Date().toISOString(),source_dataset:'outputs/v2.1',source_recovery_performed:false,records_read:records.length,individual_records_read:records.length,master_rows_read:master.length,manifest_rows_read:manifest.length,audit_report_read:true,campaign_overlap_review_rows_read:dedup.length,review_candidates_ranked:review.length,selected_for_source_recovery:queue.length,qualified_records_added:0,record_ids_changed:false,v2_1_modified:false,raw_v2_0_modified:false,rank_method:{weights:'credibility 3; campaign detail 2; Reddit role 2; measurable outcomes 2; original-source availability 2; GTM usefulness 2',tie_break:'case_study_id ascending',note:'Deterministic prioritization heuristic based only on exported v2.1 fields; not a factual validation. Original-source availability means presence of source URL(s) and excerpt in export, not successful retrieval.'},qualification_status_counts:Object.fromEntries(['qualified','review','rejected'].map(s=>[s,records.filter(r=>r.qualification_status===s).length])),source_type_counts:Object.fromEntries([...new Set(review.map(x=>x.r.source_type))].map(t=>[t,review.filter(x=>x.r.source_type===t).length])),confidence_counts:Object.fromEntries([...new Set(review.map(x=>x.r.source_confidence))].map(t=>[t,review.filter(x=>x.r.source_confidence===t).length])),missing_information_patterns:Object.fromEntries(Object.entries(missingCounts).sort((a,b)=>b[1]-a[1])),overlap_review:{records_with_same_url_or_legacy_overlap:overlapping.length,repeated_source_url_groups:[...dupUrlGroups.entries()].filter(([,v])=>v.length>1).map(([url,ids])=>({url,record_ids:ids})),candidate_rows:overlapping},files_read:['records/*.json','master.jsonl','manifest.json','audit-report.md','campaign-dedup-review.csv'],files_created:['recovery_queue.json','recovery_queue.csv','recovery_plan.md','source_recovery_status.json']};
const plan=`# Reddit case study v2.2 — source recovery plan\n\n## Scope and snapshot protection\n\nRanked all ${review.length} v2.1 records marked \`review\` using only the local v2.1 files. No webpages were fetched. v2.1 and the v2.0 raw export were not modified. Queue scores are triage aids, not evidence grades or qualification decisions.\n\n## Ranking method\n\nDeterministic weighted score: source credibility ×3; campaign-specific detail ×2; Reddit's documented role ×2; measurable outcomes ×2; source availability ×2; GTM usefulness ×2. Confidence/source class contribute to credibility. Extracted campaign objective, audience, formats, creative, execution, tactics, tools, attribution, and learnings contribute to detail. Reddit role is scored only when explicitly recorded. Reported metrics/outcomes contribute to outcome score. Original and supporting URLs plus existing excerpts contribute to availability; URL presence does not mean a page was fetched. GTM usefulness reflects concrete audience, execution, objective, format and outcome evidence. Ties break by existing record ID.\n\n## Top 30\n\n| Rank | ID | Company / campaign | Score | Recovery rationale |\n|---:|---|---|---:|---|\n${queue.map(q=>`| ${q.priority_rank} | ${q.case_study_id} | ${q.company} — ${q.campaign} | ${q.priority_score} | ${q.why_recovery_priority.replaceAll('|','/')} |`).join('\n')}\n\nThe JSON queue contains exact URLs, excerpts, conflicts, provenance, missing-information checklist, overlap notes, and the verification questions for each selected record.\n\n## Recovery priorities\n\n1. Start with the original source URL, then open supporting content-source URLs and source-evidence URLs; record actual page title, publisher, author, publication date, and retrievable source text.\n2. Prefer company/agency campaign pages, first-person founder or operator accounts, and campaign-owner interviews with explicit execution details. Use award entries and trade press as corroboration, clearly labeling self-reported/vendor-reported measures.\n3. Verify campaign identity, dates, objective, Reddit's channel role, audience/subreddits, execution, creative/formats, measurement/attribution, outcomes and lessons against source wording. Preserve disagreements as separate source claims.\n4. For inaccessible or changed URLs, record retrieval status and timestamp; seek public archived/alternate source material only where permitted. Do not substitute generic guidance or a page that merely mentions Reddit.\n5. Re-run campaign-level dedup review after recovery. Keep distinct campaigns from one company separate; shared URLs and same-company legacy matches are leads for manual comparison, not merge instructions.\n6. Promote a record only after the source documents company/campaign, objective/problem, actual Reddit execution, specific tactics, and outcomes or concrete lessons.\n\n## Overlap concerns\n\nThe v2.1 review identifies ${[...dupUrlGroups.values()].filter(x=>x.length>1).length} repeated source-URL groups. Its dedup review also flags ${overlapping.length} candidate rows through shared URLs, repeated company/campaign keys, or potential overlaps with the legacy collection. The CSV is a candidate-level review list; identical URLs can describe different campaigns, and legacy matches do not establish duplicates. Confirm campaign name, dates, objectives, execution, creative and outcome before consolidating.\n\n## Missing-information patterns\n\nMost frequently absent from the review candidates (counts are missing/unextracted across ${review.length} records):\n\n${Object.entries(missingCounts).sort((a,b)=>b[1]-a[1]).slice(0,15).map(([k,v])=>`- \`${k}\`: ${v}`).join('\n')}\n\nThese counts combine null/empty normalized fields and the raw export's not-found/not-extracted flags; they describe the local extract, not necessarily the contents of the source pages.\n\n## Files\n\n- \`recovery_queue.json\`: full structured queue of 30 selected records.\n- \`recovery_queue.csv\`: spreadsheet-friendly queue.\n- \`source_recovery_status.json\`: scope, counts, scoring recipe, and overlap/missing-field summaries.\n- \`recovery_plan.md\`: this plan and ranked rationale.\n`;
await fs.writeFile(path.join(out,'recovery_queue.json'),JSON.stringify(queue,null,2)+'\n');
await fs.writeFile(path.join(out,'recovery_queue.csv'),csv);
await fs.writeFile(path.join(out,'recovery_plan.md'),plan);
await fs.writeFile(path.join(out,'source_recovery_status.json'),JSON.stringify(status,null,2)+'\n');
console.log(JSON.stringify({records_read:records.length,review_candidates:review.length,selected:queue.length,top10:queue.slice(0,10).map(({priority_rank,case_study_id,company,campaign,priority_score})=>({priority_rank,case_study_id,company,campaign,priority_score})),files:status.files_created},null,2));

