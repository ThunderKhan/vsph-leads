export const runStatuses = ['queued', 'running', 'recoverable', 'cancelling', 'completed', 'partial', 'cancelled', 'failed'] as const;
export const auditStatuses = ['completed', 'partial', 'blocked', 'error'] as const;
export const actions = ['resolve_website', 'resolve_identity', 'review_missing_website', 'inspect_evidence_gap', 'review_audit'] as const;
export const runHandlers = ['synthetic_http_audit_v1','synthetic_contact_research_v1','synthetic_adaptive_research_v1','synthetic_browser_audit_v1'] as const;
export type RunHandler = typeof runHandlers[number];
type RunStatus = typeof runStatuses[number];
type AuditStatus = typeof auditStatuses[number];
export type Action = typeof actions[number];
type StageCounts = Record<AuditStatus, number>;
type RunCounts = Record<RunStatus, number>;
export type AuditSummary = {id: string; status: AuditStatus; completed_at: string};
export type CompanySummary = {
  id: string; business_name: string | null; website_url: string | null;
  website_resolution: 'candidate_unverified' | 'not_discovered' | 'ambiguous';
  identity_resolution: 'unresolved' | 'source_linked' | 'ambiguous';
  source_observations: number; last_activity_at: string | null;
  has_captured_audit_evidence: boolean; latest_http: AuditSummary | null;
  latest_browser: AuditSummary | null; next_action: Action | null;
};
export type RunSummary = {id: string; company_id: string; business_name: string | null;
  status: RunStatus; handler: RunHandler; stop_reason: string | null; updated_at: string;
  last_event: string | null; last_sequence: number};
export type OpportunitySummary = {id:string; company_id:string; business_name:string|null; outcome:'qualified'|'inconclusive'|'rejected'; review_disposition:'saved'|'unsaved'|'approved'|'rejected'|'deferred'|null;has_captured_audit_evidence?:boolean|null;lower:number;upper:number};
type QualificationSummary = {total:number;pending_review:number;ranked:OpportunitySummary[];read_at:string};
export type DailyActivity = {day: string; businesses_observed: number; audit_attempts: number};
export type OverviewAnalytics = {daily_activity: DailyActivity[]; review: {pending:number; approved:number; rejected:number; deferred:number}};
export type OverviewData = {
  scope: 'all_stored_workspace'; as_of: string; details_read_at: string;
  metrics: {businesses: number; companies_with_audit_attempts: number;
    companies_with_audit_evidence: number; companies_without_audit_evidence: number;
    http: StageCounts; browser: StageCounts; runs: RunCounts};
  qualification: QualificationSummary;
  analytics?: OverviewAnalytics | null;
  recent_companies: CompanySummary[]; active_runs: RunSummary[]; recent_terminal_runs: RunSummary[];
};
export const activeCount = (r: RunCounts) => r.queued + r.running + r.recoverable + r.cancelling;
export const terminalCount = (r: RunCounts) => r.completed + r.partial + r.cancelled + r.failed;
export const attemptCount = (r: StageCounts) => r.completed + r.partial + r.blocked + r.error;
const terminal = (s: RunStatus) => ['completed', 'partial', 'cancelled', 'failed'].includes(s);
const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const count = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const id = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9_-]{1,80}$/.test(v);
const nullable = (v: unknown): v is string | null => v === null || typeof v === 'string';
const stamp = (v: unknown): v is string => typeof v === 'string' && /(?:Z|\+00:00)$/.test(v) && Number.isFinite(Date.parse(v));
const member = <T extends string>(v: unknown, values: readonly T[]): v is T => values.some(s => s === v);
function counts<K extends string>(v: unknown, keys: readonly K[]): v is Record<K, number> {
  return record(v) && keys.every(k => count(v[k]));
}
function audit(v: unknown): v is AuditSummary | null {
  return v === null || (record(v) && id(v.id) && member(v.status, auditStatuses) && stamp(v.completed_at));
}
function company(v: unknown): v is CompanySummary {
  return record(v) && id(v.id) && nullable(v.business_name) && nullable(v.website_url) &&
    member(v.website_resolution, ['candidate_unverified', 'not_discovered', 'ambiguous']) &&
    member(v.identity_resolution, ['unresolved', 'source_linked', 'ambiguous']) &&
    count(v.source_observations) && (v.last_activity_at === null || stamp(v.last_activity_at)) &&
    typeof v.has_captured_audit_evidence === 'boolean' && audit(v.latest_http) && audit(v.latest_browser) &&
    (v.next_action === null || member(v.next_action, actions));
}
function run(v: unknown): v is RunSummary {
  return record(v) && id(v.id) && id(v.company_id) && nullable(v.business_name) &&
    member(v.status, runStatuses) && member(v.handler, runHandlers) && nullable(v.stop_reason) && stamp(v.updated_at) &&
    nullable(v.last_event) && count(v.last_sequence) && ((v.last_event === null) === (v.last_sequence === 0));
}
function opportunity(v:unknown):v is OpportunitySummary {
  return record(v)&&id(v.id)&&id(v.company_id)&&nullable(v.business_name)&&
    member(v.outcome,['qualified','inconclusive','rejected'])&&(v.review_disposition===null||member(v.review_disposition,['saved','unsaved','approved','rejected','deferred']))&&
    (v.has_captured_audit_evidence===undefined||v.has_captured_audit_evidence===null||typeof v.has_captured_audit_evidence==='boolean')&&
    typeof v.lower==='number'&&Number.isFinite(v.lower)&&typeof v.upper==='number'&&Number.isFinite(v.upper)&&
    v.lower>=0&&v.upper<=100&&v.lower<=v.upper;
}
function qualification(v:unknown):v is QualificationSummary {
  return record(v)&&count(v.total)&&count(v.pending_review)&&v.pending_review<=v.total&&stamp(v.read_at)&&Array.isArray(v.ranked)&&
    v.ranked.length<=Math.min(8,v.total)&&v.ranked.every(opportunity)&&new Set(v.ranked.map(o=>o.id)).size===v.ranked.length;
}
function validAnalytics(value: unknown, asOf: string, businesses: number, attempts: number, q: QualificationSummary): boolean {
  if (value === undefined || value === null) return true;
  if (!record(value) || !Array.isArray(value.daily_activity) || value.daily_activity.length !== 30 ||
      !counts(value.review, ['pending','approved','rejected','deferred'] as const)) return false;
  const review = value.review;
  if (review.pending !== q.pending_review || review.pending+review.approved+review.rejected+review.deferred !== q.total) return false;
  const end = Date.parse(asOf.slice(0,10)+'T00:00:00Z');
  if (!Number.isFinite(end)) return false;
  let auditTotal = 0;
  for (const [i,day] of value.daily_activity.entries()) {
    if (!record(day) || day.day !== new Date(end-(29-i)*86400000).toISOString().slice(0,10) ||
        !count(day.businesses_observed) || day.businesses_observed > businesses || !count(day.audit_attempts)) return false;
    auditTotal += day.audit_attempts;
  }
  return auditTotal <= attempts;
}
export function validOverview(v: unknown): v is OverviewData {
  if (!record(v) || v.scope !== 'all_stored_workspace' || !stamp(v.as_of) || !stamp(v.details_read_at) ||
    Date.parse(v.details_read_at) < Date.parse(v.as_of) || !record(v.metrics) || !qualification(v.qualification)) return false;
  const m = v.metrics;
  if (!count(m.businesses) || !count(m.companies_with_audit_attempts) ||
      !count(m.companies_with_audit_evidence) || !count(m.companies_without_audit_evidence) ||
      !counts(m.http, auditStatuses) || !counts(m.browser, auditStatuses) || !counts(m.runs, runStatuses)) return false;
  if (m.companies_with_audit_evidence + m.companies_without_audit_evidence !== m.businesses ||
      m.companies_with_audit_evidence > m.companies_with_audit_attempts ||
      m.companies_with_audit_attempts > m.businesses ||
      m.companies_with_audit_attempts > attemptCount(m.http) + attemptCount(m.browser) || m.browser.blocked !== 0) return false;
  if (!validAnalytics(v.analytics,v.as_of,m.businesses,attemptCount(m.http)+attemptCount(m.browser),v.qualification)) return false;
  if (!Array.isArray(v.recent_companies) || !Array.isArray(v.active_runs) || !Array.isArray(v.recent_terminal_runs) ||
      v.recent_companies.length > Math.min(12, m.businesses) ||
      v.active_runs.length > Math.min(12, activeCount(m.runs)) ||
      v.recent_terminal_runs.length > Math.min(12, terminalCount(m.runs))) return false;
  if (!v.recent_companies.every(company) || !v.active_runs.every(run) || !v.recent_terminal_runs.every(run)) return false;
  const allRuns = [...v.active_runs, ...v.recent_terminal_runs];
  return v.active_runs.every(r => !terminal(r.status)) && v.recent_terminal_runs.every(r => terminal(r.status)) &&
    new Set(allRuns.map(r => r.id)).size === allRuns.length &&
    new Set(v.recent_companies.map(c => c.id)).size === v.recent_companies.length;
}
export async function getOverview(signal: AbortSignal): Promise<OverviewData> {
  const response = await fetch('/api/overview', {method: 'GET', signal, redirect: 'error', cache: 'no-store'});
  if (!response.ok) throw new Error('Overview unavailable');
  const data: unknown = await response.json();
  signal.throwIfAborted();
  if (!validOverview(data)) throw new Error('Invalid overview response');
  return data;
}
