import {validOverview, type CompanySummary, type OverviewData} from './api';

// Presentation-only fixture. Never imported into the database or sent to an API.
export type PreviewScenario = 'normal'|'empty'|'large'|'error'|'loading'|'partial'|'stale'|'long-names';
export function previewScenario(value:string|null):PreviewScenario {
  switch(value){case 'empty':case 'large':case 'error':case 'loading':case 'partial':case 'stale':case 'long-names':return value;default:return 'normal';}
}
export function makePreviewData(scenario:PreviewScenario='normal'): OverviewData {
  const asOf = new Date().toISOString();
  const dayEnd = Date.parse(asOf.slice(0,10)+'T00:00:00Z');
  const observed = [12,18,15,26,21,8,13,29,35,25,41,36,18,22,45,37,51,42,63,27,35,58,48,71,66,84,53,74,91,39];
  const audits = [3,8,5,12,9,4,6,14,17,11,21,13,9,10,24,18,30,22,32,14,16,27,24,35,30,42,26,37,45,18];
  const names = ['Cedar & Vale Dental','Northstar Fabrication','Juniper Wellness Studio','Harborlight Interiors','Meridian Cycle Works','Blue Finch Accounting'];
  const recent_companies: CompanySummary[] = names.map((business_name,i)=>({
    id:'preview-company-'+i,business_name,website_url:'https://'+['cedar-vale','northstar','juniper','harborlight','meridian','blue-finch'][i]+'.example.test/',
    website_resolution:'candidate_unverified',identity_resolution:'source_linked',source_observations:i+2,
    last_activity_at:new Date(Date.parse(asOf)-i*3600000).toISOString(),has_captured_audit_evidence:i!==2&&i!==4,
    latest_http:null,latest_browser:null,next_action:i===2||i===4?'inspect_evidence_gap':'review_audit'
  }));
  const data: OverviewData = {
    scope:'all_stored_workspace',as_of:asOf,details_read_at:asOf,
    metrics:{businesses:1284,companies_with_audit_attempts:968,companies_with_audit_evidence:864,companies_without_audit_evidence:420,
      http:{completed:780,partial:150,blocked:65,error:35},browser:{completed:185,partial:30,blocked:0,error:12},
      runs:{queued:3,running:2,recoverable:0,cancelling:0,completed:126,partial:8,cancelled:3,failed:2}},
    qualification:{total:186,pending_review:48,read_at:asOf,ranked:recent_companies.slice(0,4).map((company,i)=>({
      id:'preview-opportunity-'+i,company_id:company.id,business_name:company.business_name,
      has_captured_audit_evidence:company.has_captured_audit_evidence,
      outcome:i===3?'inconclusive':'qualified',review_disposition:i===1?'approved':null,lower:82-i*7,upper:94-i*5
    }))},
    analytics:{daily_activity:observed.map((businesses_observed,i)=>({day:new Date(dayEnd-(29-i)*86400000).toISOString().slice(0,10),businesses_observed,audit_attempts:audits[i]})),
      review:{pending:48,approved:106,rejected:20,deferred:12}},
    recent_companies,
    active_runs:[{id:'preview-run-active',company_id:recent_companies[0].id,business_name:recent_companies[0].business_name,status:'running',handler:'synthetic_http_audit_v1',stop_reason:null,updated_at:asOf,last_event:null,last_sequence:0}],
    recent_terminal_runs:[{id:'preview-run-failed',company_id:recent_companies[2].id,business_name:recent_companies[2].business_name,status:'failed',handler:'synthetic_browser_audit_v1',stop_reason:'fixture_unavailable',updated_at:asOf,last_event:null,last_sequence:0}]
  };
  if(scenario==='empty'){
    const zero={completed:0,partial:0,blocked:0,error:0};
    data.metrics={businesses:0,companies_with_audit_attempts:0,companies_with_audit_evidence:0,companies_without_audit_evidence:0,http:{...zero},browser:{...zero},runs:{queued:0,running:0,recoverable:0,cancelling:0,completed:0,partial:0,cancelled:0,failed:0}};
    data.qualification={total:0,pending_review:0,read_at:asOf,ranked:[]};
    data.analytics={daily_activity:data.analytics!.daily_activity.map(day=>({...day,businesses_observed:0,audit_attempts:0})),review:{pending:0,approved:0,rejected:0,deferred:0}};
    data.recent_companies=[];data.active_runs=[];data.recent_terminal_runs=[];
  } else if(scenario==='large'){
    data.metrics.businesses=100000;data.metrics.companies_without_audit_evidence=100000-data.metrics.companies_with_audit_evidence;
  } else if(scenario==='partial'){
    data.analytics=null;
    data.recent_companies=data.recent_companies.map((company,i)=>i===2?{...company,website_url:null,website_resolution:'not_discovered',next_action:'review_missing_website'}:company);
    const ranked=data.qualification.ranked[0];ranked.has_captured_audit_evidence=null;
    data.recent_companies=data.recent_companies.filter(company=>company.id!==ranked.company_id);
  } else if(scenario==='long-names'){
    data.recent_companies=data.recent_companies.map(company=>({...company,business_name:company.business_name+' International Research, Technology and Advanced Manufacturing Services',website_url:'https://extremely-long-business-identifier-for-layout-testing.example.test/'}));
    data.qualification.ranked=data.qualification.ranked.map(item=>({...item,business_name:data.recent_companies.find(company=>company.id===item.company_id)?.business_name??item.business_name}));
  }
  if(!validOverview(data)) throw new Error('Invalid dashboard preview fixture');
  return data;
}
