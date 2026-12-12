import {useEffect, useState} from 'react';
import {activeCount, attemptCount, getOverview, terminalCount, type Action, type DailyActivity, type CompanySummary, type OverviewData, type RunSummary, type RunHandler} from './api';
import './overview.css';

export interface OverviewNavigation {
  onDiscover: () => void;
  onCompany: (id: string, section: 'Overview' | 'Audit' | 'Evidence' | 'Opportunity' | 'Review') => void;
  onRun: (companyId: string, runId: string, handler: RunHandler) => void;
}
const companyName = (c: CompanySummary) => c.business_name ?? c.website_url ?? 'Unknown business';
const human = (value: string) => value.replaceAll('_', ' ');
const handlerLabels: Record<RunHandler,string> = {synthetic_http_audit_v1:'HTTP audit', synthetic_contact_research_v1:'Contact research', synthetic_adaptive_research_v1:'Adaptive investigation', synthetic_browser_audit_v1:'Browser audit'};
const labels: Record<Action, string> = {
  resolve_website: 'Inspect conflicting website hints',
  resolve_identity: 'Inspect ambiguous identity',
  review_missing_website: 'Review missing website information',
  inspect_evidence_gap: 'Inspect missing captured audit evidence',
  review_audit: 'Review stored audit results',
};
const sections: Record<Action, 'Overview' | 'Audit' | 'Evidence'> = {
  resolve_website: 'Evidence', resolve_identity: 'Evidence', review_missing_website: 'Overview',
  inspect_evidence_gap: 'Audit', review_audit: 'Audit',
};
const dateTime = new Intl.DateTimeFormat(undefined, {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC'});
function Timestamp({value}: {value: string}) {
  return <time dateTime={value} title={value}>{dateTime.format(new Date(value))} UTC</time>;
}
const dayLabel = new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',timeZone:'UTC'});
const formatDay = (day:string) => dayLabel.format(new Date(day+'T00:00:00Z'));
type Period = 7 | 30;
function ActivityChart({days,period}: {days: DailyActivity[]; period: Period}) {
  const visible = days.slice(-period);
  const [selected,setSelected] = useState<number|null>(null);
  const index = Math.min(selected ?? visible.length-1,visible.length-1);
  const point = visible[index];
  const max = Math.max(1,...visible.map(day=>day.businesses_observed));
  const x = (i:number) => 12+i*576/(visible.length-1);
  const y = (value:number) => 148-value*132/max;
  const points = visible.map((day,i)=>x(i)+','+y(day.businesses_observed)).join(' ');
  const hasActivity = visible.some(day=>day.businesses_observed>0);
  return <div className="overview-chart">
    <div className="overview-chart-readout"><strong>{point.businesses_observed.toLocaleString()}</strong><span> businesses observed · {formatDay(point.day)} UTC</span></div>
    <div className="overview-chart-plot">
      <div className="overview-axis" aria-hidden="true"><span>{max.toLocaleString()}</span><span>0</span></div>
      <svg viewBox="0 0 600 160" preserveAspectRatio="none" role="img" aria-label={hasActivity?'Daily distinct businesses observed, '+period+' UTC days':'No recorded business observations in this period'}
        onPointerMove={event=>{if(event.pointerType==='mouse'){const rect=event.currentTarget.getBoundingClientRect(); const pos=(event.clientX-rect.left)/rect.width*600;setSelected(Math.max(0,Math.min(visible.length-1,Math.round((pos-12)/576*(visible.length-1)))));}}}>
        {[16,60,104,148].map(value=><line key={value} x1="12" x2="588" y1={value} y2={value} className="overview-gridline"/>)}
        {hasActivity && <><polyline points={points} fill="none" className="overview-chart-line"/>
          <line x1={x(index)} x2={x(index)} y1="16" y2="148" className="overview-crosshair"/>
          <circle cx={x(index)} cy={y(point.businesses_observed)} r="4" className="overview-chart-point"/></>}
      </svg>
      {!hasActivity && <span className="overview-chart-empty">No recorded activity in this period</span>}
    </div>
    <div className="overview-chart-dates"><span>{formatDay(visible[0].day)}</span><span>{formatDay(visible[visible.length-1].day)} · UTC</span></div>
    <div className="overview-chart-scrubber"><label htmlFor="activity-day">Inspect day</label><input id="activity-day" type="range" min="0" max={visible.length-1} value={index} aria-valuetext={formatDay(point.day)+': '+point.businesses_observed+' businesses observed'} onChange={e=>setSelected(Number(e.target.value))}/></div>
  </div>;
}
function DiscoverySnapshot({data}: {data: OverviewData}) {
  const [period,setPeriod] = useState<Period>(7);
  const m = data.metrics;
  const coverage = m.businesses ? m.companies_with_audit_evidence / m.businesses * 100 : null;
  const analytics = data.analytics;
  const days = analytics?.daily_activity.slice(-period);
  const auditMax = Math.max(1,...(days?.map(day=>day.audit_attempts)??[]));
  const review = analytics?.review;
  const reviews = review ? ([['Pending',review.pending],['Approved',review.approved],['Rejected',review.rejected],['Deferred',review.deferred]] as const) : [];
  return <>
    <section className="overview-hero" aria-labelledby="workspace-summary">
      <div className="overview-report-heading"><h2 id="workspace-summary">Workspace summary</h2><small>All stored records · synthetic scope</small></div>
      <div className="overview-hero-grid">
        <div className="overview-trend">
          <div className="overview-trend-heading"><div><span>Total distinct stored businesses</span><strong className="overview-business-count">{m.businesses.toLocaleString()}</strong></div>
            {analytics && <div className="overview-period" role="group" aria-label="Activity period">{([7,30] as const).map(value=><button key={value} type="button" aria-pressed={period===value} onClick={()=>setPeriod(value)}>{value} days</button>)}</div>}
          </div>
          <h3 className="overview-chart-title">Recorded discovery activity</h3>
          {analytics ? <ActivityChart key={period} days={analytics.daily_activity} period={period}/> : <p>Historical activity unavailable.</p>}
          <small className="overview-chart-note">Distinct businesses observed each day; repeat observations on different days may count again. Today is partial.</small>
        </div>
        <aside className="overview-attention">
          <h3>{m.businesses===0?'Start with stored intelligence':'Needs attention'}</h3>
          {m.businesses===0?<><p>No businesses are stored yet. Open Discover to inspect or import records using an approved source.</p><span className="overview-attention-hint">Use Open Discover to begin.</span></>:<>
            <dl className="overview-attention-list"><div><dt>Pending opportunity review</dt><dd>{data.qualification.pending_review.toLocaleString()}</dd></div>
              <div><dt>Businesses without captured evidence</dt><dd>{m.companies_without_audit_evidence.toLocaleString()}</dd></div>
              <div><dt>Failed research runs</dt><dd>{m.runs.failed.toLocaleString()}</dd></div></dl>
            <small>Review and evidence details are available in each business dossier.</small>
          </>}
        </aside>
      </div>
      <div className="overview-hero-footer"><small>Updated <Timestamp value={data.as_of}/></small><small>Recorded evidence, not verified real-world facts.</small></div>
    </section>
    <section className="overview-report" aria-labelledby="report-heading">
      <div className="overview-report-heading"><h2 id="report-heading">Intelligence breakdown</h2></div>
      <div className="overview-analytics-grid">
        <section className="overview-panel overview-report-module"><h3>Evidence coverage</h3>
          <strong className="overview-module-value">{coverage===null?'—':coverage.toLocaleString(undefined,{maximumFractionDigits:1})+'%'}</strong>
          <div className="overview-coverage-track" role="img" aria-label={m.companies_with_audit_evidence+' of '+m.businesses+' businesses with captured audit evidence'}><div className="overview-coverage-fill" style={{width:(coverage??0)+'%'}}/></div>
          <dl className="overview-report-list"><div><dt>Captured evidence</dt><dd>{m.companies_with_audit_evidence.toLocaleString()}</dd></div><div><dt>No captured evidence</dt><dd>{m.companies_without_audit_evidence.toLocaleString()}</dd></div><div><dt>Audit attempted</dt><dd>{m.companies_with_audit_attempts.toLocaleString()}</dd></div></dl>
          <small>{coverage===null?'No businesses to measure yet.':'Missing evidence does not mean a broken website.'}</small>
        </section>
        <section className="overview-panel overview-report-module"><h3>Opportunity review</h3><strong className="overview-module-value">{data.qualification.total.toLocaleString()}</strong>
          <small>Stored opportunities</small>
          <dl className="overview-report-list">{reviews.length?reviews.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value.toLocaleString()}</dd></div>):<div><dt>Pending</dt><dd>{data.qualification.pending_review.toLocaleString()}</dd></div>}</dl>
          <small>{review?'Human decisions, separate from machine qualification.':'Full review breakdown unavailable.'}</small>
        </section>
        <section className="overview-panel overview-report-module"><h3>Audit activity <small>· {period} days</small></h3>
          <strong className="overview-module-value">{days?days.reduce((sum,day)=>sum+day.audit_attempts,0).toLocaleString():'—'}</strong><small>Recorded audit attempts</small>
          {days && <div className="overview-audit-bars" role="img" aria-label={'Daily audit attempts: '+days.map(day=>day.day+': '+day.audit_attempts).join(', ')}>{days.map(day=><div key={day.day} title={formatDay(day.day)+': '+day.audit_attempts+' attempts'}><span style={{height:(day.audit_attempts/auditMax*100)+'%'}}/></div>)}</div>}
          <div className="overview-chart-dates">{days&&<><span>{formatDay(days[0].day)}</span><span>{formatDay(days[days.length-1].day)} UTC</span></>}</div>
          <small>Repeated attempts counted separately.</small>
        </section>
      </div>
    </section>
  </>;
}
function RunList({runs, onRun, empty}: {runs: RunSummary[]; onRun: OverviewNavigation['onRun']; empty: string}) {
  return runs.length ? <ul className="overview-list">{runs.map(r => <li key={r.id}>
    <div><strong>{r.business_name ?? 'Unknown business'}</strong><span className="overview-state">{human(r.status)}</span>
      <small>{handlerLabels[r.handler]}</small><small>{r.last_event ? human(r.last_event) + ' · sequence ' + r.last_sequence : 'No persisted event'}</small>
      {r.stop_reason && <small>{human(r.stop_reason)}</small>}
      <small>Updated <time dateTime={r.updated_at}>{new Date(r.updated_at).toISOString()}</time></small></div>
    <button className="secondary" onClick={() => onRun(r.company_id, r.id, r.handler)} aria-label={'Open run ' + r.id}>Inspect run</button>
  </li>)}</ul> : <p>{empty}</p>;
}
export function Overview({onDiscover, onCompany, onRun}: OverviewNavigation) {
  const [revision, setRevision] = useState(0);
  const [diagnosticsOpen,setDiagnosticsOpen] = useState(false);
  const [result, setResult] = useState<{revision: number; data: OverviewData} | {revision: number; error: true} | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    getOverview(controller.signal).then(data => {
      if (!controller.signal.aborted) setResult({revision, data});
    }).catch(() => {
      if (!controller.signal.aborted) setResult({revision, error: true});
    });
    return () => controller.abort();
  }, [revision]);
  const current = result?.revision === revision ? result : null;
  const data = current && 'data' in current ? current.data : null;
  return <main className="overview-page" aria-busy={!current}>
    <header className="overview-header"><div>
      <h1>Overview</h1></div>
      <div className="overview-controls"><button className="secondary overview-refresh" onClick={() => {setDiagnosticsOpen(false);setRevision(n => n + 1);}} disabled={!current}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 7v5h-5M4 17v-5h5M6 8a7 7 0 0 1 12-2l2 6M4 12l2 6a7 7 0 0 0 12-2"/></svg><span>Refresh</span></button>
        <button onClick={onDiscover}>Open Discover</button></div></header>
    {!current && <section className="overview-panel overview-loading" role="status"><p>Loading the local workspace snapshot…</p><div aria-hidden="true" className="overview-loading-lines"><span/><span/><span/></div></section>}
    {current && 'error' in current && <section className="overview-panel"><h2>Overview unavailable</h2>
      <p role="alert">The local API could not load or validate the workspace. No placeholder metrics are displayed.</p>
      <button className="secondary" onClick={() => setRevision(n => n + 1)}>Retry</button></section>}
    {data && <>
    <DiscoverySnapshot data={data}/>
    <div className="overview-intelligence-grid">
      <section className="overview-panel overview-recent" aria-labelledby="recent-heading">
        <div className="overview-section-title"><h2 id="recent-heading">Recent discoveries</h2><small>Latest {data.recent_companies.length} of {data.metrics.businesses.toLocaleString()} businesses</small></div>
        {data.recent_companies.length === 0 ? <p className="overview-quiet-empty">No stored intelligence yet.</p> :
          <div className="overview-table-wrap" role="region" aria-label="Recent intelligence table" tabIndex={0}>
            <table className="overview-table"><thead><tr><th scope="col">Business</th><th scope="col">Evidence</th><th scope="col">Last activity</th></tr></thead>
              <tbody>{data.recent_companies.map(c => <tr key={c.id}>
                <th scope="row"><button className="overview-text-action" onClick={() => onCompany(c.id, 'Overview')}>{companyName(c)}</button>
                  {c.website_url && <small>{c.website_url}</small>}
                  <small>{c.website_resolution === 'ambiguous' ? 'Conflicting website hints' : c.website_resolution === 'candidate_unverified' ? 'Unverified website' : 'Website not discovered'} · {human(c.identity_resolution)} identity</small></th>
                <td>{c.has_captured_audit_evidence ? 'Captured' : 'Not captured'}<small>{c.source_observations} source observations</small></td>
                <td>{c.last_activity_at ? <Timestamp value={c.last_activity_at}/> : 'Unknown'}</td>
              </tr>)}</tbody>
            </table>
          </div>}
        <small className="overview-section-foot">Latest recorded activity</small>
      </section>
      <section className="overview-panel" aria-labelledby="qualification-heading">
        <div className="overview-section-title"><h2 id="qualification-heading">Priority opportunities</h2></div>
        <p className="overview-qualification-summary">{data.qualification.total} stored opportunities · {data.qualification.pending_review} pending review</p>
        {data.qualification.ranked.length ? <ul className="overview-list overview-opportunities">{data.qualification.ranked.map(o=><li key={o.id}>
          <div className="overview-opportunity-identity"><button className="overview-text-action" aria-label={'Inspect opportunity: '+(o.business_name ?? 'Unknown business')} onClick={()=>onCompany(o.company_id,'Opportunity')}>{o.business_name ?? 'Unknown business'}</button><small>Qualification: {human(o.outcome)}</small></div>
          <div className="overview-opportunity-score"><strong>{o.lower}–{o.upper}</strong><small>Score interval</small></div>
          <div className="overview-opportunity-review"><small>Human disposition: {o.review_disposition ? human(o.review_disposition) : 'Not recorded'}</small></div>
          <button className="secondary overview-review-button" onClick={()=>onCompany(o.company_id,'Review')}>Inspect review</button>
        </li>)}</ul>:<p className="overview-quiet-empty">No stored opportunity assessments.</p>}
        <small className="overview-section-foot">Rubric scores, not sale probabilities.</small>
      </section>
    </div>
    <details className="overview-panel overview-diagnostics" open={diagnosticsOpen} onToggle={event=>setDiagnosticsOpen(event.currentTarget.open)}>
      <summary><span><strong>Research and audit activity</strong><small>Run history, audit attempts and next actions</small></span><span className="overview-diagnostic-counts"><span>{activeCount(data.metrics.runs)} active runs</span><span>{terminalCount(data.metrics.runs)} terminal runs</span><span>{data.metrics.runs.failed} failed</span></span></summary>
      {diagnosticsOpen && <div className="overview-diagnostic-body">
    <div className="overview-columns">
      <section className="overview-panel" aria-labelledby="activity-heading"><h2 id="activity-heading">Research activity</h2>
        <p>Run status breakdown</p>
        <dl className="overview-status-grid">{Object.entries(data.metrics.runs).map(([state, n]) => <div key={state}><dt>{human(state)}</dt><dd>{n}</dd></div>)}</dl>
        <h3>Active runs</h3><RunList runs={data.active_runs} onRun={onRun} empty="No active runs are stored."/>
        <h3>Recent terminal runs</h3><RunList runs={data.recent_terminal_runs} onRun={onRun} empty="No terminal runs are stored."/>
        <p className="overview-timestamp">Up to eight records per list, ordered by persisted update time.</p>
      </section>
      <div className="overview-stack">
        <section className="overview-panel"><h2>Audit activity</h2>
          <p>{data.metrics.companies_with_audit_attempts} distinct businesses have an audit attempt. Repeated audits are counted separately below.</p>
          {([['HTTP', data.metrics.http], ['Browser', data.metrics.browser]] as const).map(([stage, counts]) => <div className="overview-stage" key={stage}>
            <h3>{stage} · {attemptCount(counts)} attempts</h3><dl className="overview-status-grid">{Object.entries(counts).filter(([s]) => stage === 'HTTP' || s !== 'blocked').map(([s, n]) => <div key={s}><dt>{human(s)}</dt><dd>{n}</dd></div>)}</dl>
          </div>)}</section>
        <section className="overview-panel"><h2>Next actions</h2><p>Based on the displayed recent companies and active runs. No action starts research.</p>
          {!data.active_runs.some(r => r.status === 'queued' || r.status === 'recoverable') && !data.recent_companies.some(c => c.next_action !== null) && <p>No specific next actions are supported by these records.</p>}
          <ul className="overview-list">{data.active_runs.filter(r => r.status === 'queued' || r.status === 'recoverable').map(r => <li key={r.id}>
            <div><strong>{r.status === 'recoverable' ? 'Inspect recoverable run' : 'Inspect queued run'}</strong><small>{r.business_name ?? r.company_id}</small></div>
            <button className="secondary" onClick={() => onRun(r.company_id, r.id, r.handler)}>Inspect</button></li>)}
            {data.recent_companies.filter(c => c.next_action !== null).map(c => <li key={c.id}>
              <div><strong>{c.next_action && labels[c.next_action]}</strong><small>{companyName(c)}</small></div>
              <button className="secondary" onClick={() => onCompany(c.id, c.next_action ? sections[c.next_action] : 'Overview')} aria-label={'Inspect ' + companyName(c)}>Inspect</button></li>)}</ul>
          <p className="overview-timestamp">Open Discover to configure a research plan.</p>
        </section>
      </div>
    </div>
    <p className="overview-timestamp">Aggregate snapshot: <Timestamp value={data.as_of}/> · Details: <Timestamp value={data.details_read_at}/> · Review: <Timestamp value={data.qualification.read_at}/>. Separate reads may differ during concurrent writes. Saved or unsaved alone is not a review decision. Lists contain up to eight records each.</p>
    </div>}</details>
    </>}
  </main>;
}
