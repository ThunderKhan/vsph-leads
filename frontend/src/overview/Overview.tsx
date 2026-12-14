import {useEffect, useRef, useState} from 'react';
import {activeCount, attemptCount, getOverview, terminalCount, type Action, type CompanySummary, type DailyActivity, type OverviewData, type RunHandler, type RunSummary} from './api';
import './overview.css';
import {Icon, IconPaths} from '../ui/Icon';

export interface OverviewNavigation {
  onDiscover: () => void;
  onOperations: () => void;
  onCompany: (id: string, section: 'Overview' | 'Audit' | 'Evidence' | 'Opportunity' | 'Review') => void;
  onRun: (companyId: string, runId: string, handler: RunHandler) => void;
}

const formatNumber = (value: number) => value.toLocaleString();
const human = (value: string) => value.replaceAll('_', ' ');
const companyName = (c: CompanySummary) => c.business_name ?? c.website_url ?? 'Unknown business';
const dateTime = new Intl.DateTimeFormat(undefined, {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC'});
const dayLabel = new Intl.DateTimeFormat(undefined, {month:'short',day:'numeric',timeZone:'UTC'});
const formatDay = (day: string) => dayLabel.format(new Date(day+'T00:00:00Z'));
const runNames: Record<RunHandler,string> = {synthetic_http_audit_v1:'HTTP audit',synthetic_contact_research_v1:'Contact research',synthetic_adaptive_research_v1:'Investigation',synthetic_browser_audit_v1:'Browser audit'};
const actionNames: Record<Action,string> = {resolve_website:'Resolve website hints',resolve_identity:'Resolve identity',review_missing_website:'Review website information',inspect_evidence_gap:'Inspect evidence gap',review_audit:'Review audit'};
const actionSections: Record<Action,'Overview'|'Audit'|'Evidence'> = {resolve_website:'Evidence',resolve_identity:'Evidence',review_missing_website:'Overview',inspect_evidence_gap:'Audit',review_audit:'Audit'};
type Period = 7 | 30;

function MetricValue({value,className}: {value:string;className?:string}) {
  const ref = useRef<HTMLElement>(null);
  const previous = useRef(value);
  useEffect(()=>{
    if(previous.current===value)return;
    previous.current=value;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches||!ref.current?.animate)return;
    const animation = ref.current.animate([{opacity:.65,transform:'translateY(2px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,easing:'ease-out'});
    return ()=>animation.cancel();
  },[value]);
  return <strong ref={ref} className={className}>{value}</strong>;
}

function Timestamp({value,relativeTo}: {value:string;relativeTo?:string}) {
  const exact = dateTime.format(new Date(value))+' UTC';
  const minutes = relativeTo?Math.floor((Date.parse(relativeTo)-Date.parse(value))/60000):-1;
  const relative = minutes<0?exact:minutes<1?'Just now':minutes<60?minutes+' min ago':minutes<1440?Math.floor(minutes/60)+'h ago':minutes<10080?Math.floor(minutes/1440)+'d ago':exact;
  return <time dateTime={value} title={exact} aria-label={exact}>{relative}</time>;
}
function domain(url:string|null) {
  if(!url)return 'Website not discovered';
  try {return new URL(url).hostname;}catch{return url;}
}

function MetricInfo({label,children}: {label:string;children:string}) {
  return <details className="ov-info"><summary aria-label={label}><Icon name="info"/></summary><div className="ov-info-popover">{children}</div></details>;
}

function ActivityChart({days}: {days:DailyActivity[]}) {
  const [selected,setSelected] = useState<number|null>(null);
  const index = Math.min(selected ?? days.length-1,days.length-1);
  const point = days[index];
  const max = Math.max(...days.map(d=>d.businesses_observed),0);
  const rawStep = Math.max(1,max/4);
  const magnitude = 10**Math.floor(Math.log10(rawStep));
  const step = Math.ceil(([1,2,2.5,5,10].find(n=>n*magnitude>=rawStep)??10)*magnitude);
  const ceiling = step*4;
  const x = (i:number) => days.length===1?300:8+i*584/(days.length-1);
  const y = (n:number) => 152-144*n/ceiling;
  const line = days.map((day,i)=>x(i)+','+y(day.businesses_observed)).join(' ');
  function choose(clientX:number,rect:DOMRect) {
    if(rect.width) setSelected(Math.max(0,Math.min(days.length-1,Math.round(((clientX-rect.left)/rect.width*600-8)/584*(days.length-1)))));
  }
  if(!max) return <div className="ov-chart-empty"><span>No observations in this period</span><small>{formatDay(days[0].day)} – {formatDay(days[days.length-1].day)} · UTC</small></div>;
  return <div className="ov-chart">
    <div className="ov-chart-top"><span><i/>Businesses observed</span><span>{formatDay(point.day)}{index===days.length-1?' · partial day':''} · <strong>{formatNumber(point.businesses_observed)}</strong></span></div>
    <div className="ov-chart-row">
      <div className="ov-axis" aria-hidden="true">{[4,3,2,1,0].map(n=><span key={n}>{formatNumber(n*step)}</span>)}</div>
      <div className="ov-plot" role="slider" tabIndex={0} aria-label="Inspect discovery activity" aria-valuemin={0} aria-valuemax={days.length-1} aria-valuenow={index} aria-valuetext={formatDay(point.day)+': '+point.businesses_observed+' businesses observed'}
        onPointerMove={event=>{if(event.pointerType==='mouse') choose(event.clientX,event.currentTarget.getBoundingClientRect());}}
        onPointerDown={event=>choose(event.clientX,event.currentTarget.getBoundingClientRect())}
        onPointerLeave={()=>setSelected(null)}
        onPointerCancel={()=>setSelected(null)}
        onFocus={()=>setSelected(current=>current??days.length-1)}
        onBlur={()=>setSelected(null)}
        onKeyDown={event=>{const movement:Record<string,number>={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1};
          if(event.key==='Home'||event.key==='End'||event.key in movement){event.preventDefault();setSelected(Math.max(0,Math.min(days.length-1,event.key==='Home'?0:event.key==='End'?days.length-1:index+movement[event.key])));}}}>
        <svg viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
          {[0,1,2,3,4].map(n=><line key={n} x1="8" x2="592" y1={y(n*step)} y2={y(n*step)} className="ov-gridline"/>)}
          <polyline points={line} className="ov-line" fill="none"/>
          {selected!==null&&<><line x1={x(index)} x2={x(index)} y1="8" y2="152" className="ov-crosshair"/><circle cx={x(index)} cy={y(point.businesses_observed)} r="4" className="ov-point"/></>}
        </svg>
        {selected!==null&&<div aria-hidden="true" className="ov-chart-tooltip" style={{left:'clamp(58px, '+(x(index)/6)+'%, calc(100% - 58px))'}}><span>{formatDay(point.day)}</span><strong>{formatNumber(point.businesses_observed)} observed</strong></div>}
      </div>
    </div>
    <div className="ov-chart-dates">{Array.from(new Set([0,Math.floor((days.length-1)/2),days.length-1])).map(i=><span key={days[i].day}>{formatDay(days[i].day)}</span>)}</div>
  </div>;
}

function EmptyWorkspace({onDiscover}: {onDiscover:()=>void}) {
  return <section className="ov-first-use ov-first-centered" aria-labelledby="ov-first-title">
    <svg className="ov-discovery-diagram" viewBox="0 0 216 64" fill="none" aria-hidden="true" focusable="false">
      <path className="ov-discovery-connector" d="M52 32H88M128 32H164" stroke="currentColor"/>
      <g className="ov-diagram-node"><rect x="12" y="12" width="40" height="40" rx="8"/><g transform="translate(20 20)"><IconPaths name="discover"/></g></g>
      <g className="ov-diagram-node ov-diagram-focus"><rect x="88" y="12" width="40" height="40" rx="8"/><g transform="translate(96 20)"><IconPaths name="evidence"/></g></g>
      <g className="ov-diagram-node"><rect x="164" y="12" width="40" height="40" rx="8"/><g transform="translate(172 20)"><IconPaths name="check"/></g></g>
    </svg>
    <h2 id="ov-first-title">Find your first business</h2>
    <p>Search approved sources, collect evidence and review potential clients.</p>
    <button className="ov-primary" onClick={onDiscover}>Open Discover <Icon name="arrow"/></button>
    <section className="ov-empty-total" aria-label="Business metrics"><strong className="overview-business-count">0</strong><span>businesses in your workspace</span></section>
  </section>;
}

function Analytics({data,onOperations}: {data:OverviewData;onOperations:()=>void}) {
  const [period,setPeriod] = useState<Period>(30);
  const analytics = data.analytics;
  const days = analytics?.daily_activity.slice(-period);
  const m = data.metrics;
  const coverage = m.companies_with_audit_evidence/m.businesses*100;
  const auditMax = Math.max(1,...(days?.map(day=>day.audit_attempts)??[]));
  return <>
    <div className="ov-hero-grid">
    <section className="ov-trend" aria-labelledby="ov-trend-title">
      <section className="ov-primary-total" aria-label="Business metrics"><span>Total stored businesses</span><MetricValue className="overview-business-count" value={formatNumber(m.businesses)}/><small>All time</small></section>
      <div className="ov-section-header"><div className="ov-heading-group"><h2 id="ov-trend-title">Discovery activity</h2><MetricInfo label="About discovery activity">Distinct businesses observed per UTC day, not new acquisitions. Repeat observations across days may count again. Today is incomplete. Recorded synthetic evidence is not verified real-world information.</MetricInfo></div>
        {analytics&&<div className="ov-period" role="group" aria-label="Activity period">{([7,30] as const).map(value=><button key={value} aria-pressed={period===value} onClick={()=>setPeriod(value)}>{value} days</button>)}</div>}
      </div>
      {days?<ActivityChart key={period} days={days}/>:<p className="ov-inline-empty">Historical activity unavailable.</p>}
    </section>
    <aside className="ov-attention" aria-labelledby="ov-attention-title">
      <h2 id="ov-attention-title">Needs attention</h2>
      <div className="ov-attention-value"><MetricValue value={formatNumber(data.qualification.pending_review)}/><span>Opportunities awaiting review</span></div>
      <button className="ov-text-button ov-show-ranked" onClick={()=>{
        const heading=document.getElementById('ov-opportunities-title');
        heading?.focus({preventScroll:true});
        heading?.scrollIntoView({block:'start',behavior:'auto'});
      }}>Show ranked opportunities <Icon name="arrow"/></button>
      <div className="ov-attention-runs"><span>Research runs</span><strong>{activeCount(m.runs)} active · {terminalCount(m.runs)} ended</strong>{m.runs.failed>0&&<span className="ov-run-failure">{formatNumber(m.runs.failed)} failed runs</span>}<button className="ov-text-button" onClick={onOperations}>Open Operations <Icon name="arrow"/></button></div>
    </aside>
    </div>
    <section aria-label="Intelligence breakdown" className="ov-report-grid">
      <section className="ov-report"><div className="ov-heading-group"><h3>Evidence coverage</h3><MetricInfo label="About evidence coverage">A stored measured HTTP observation or browser capture counts as evidence. Missing evidence does not imply a broken website.</MetricInfo></div>
        <div className="ov-report-value">{coverage.toLocaleString(undefined,{maximumFractionDigits:1})}% <small>of stored businesses</small></div>
        <div className="ov-coverage" role="img" aria-label={m.companies_with_audit_evidence+' of '+m.businesses+' businesses with captured audit evidence'}><span style={{width:coverage+'%'}}/></div>
        <dl className="ov-data-list"><div><dt><i className="ov-key captured"/>Captured</dt><dd>{formatNumber(m.companies_with_audit_evidence)}</dd></div><div><dt><i className="ov-key"/>Not captured</dt><dd>{formatNumber(m.companies_without_audit_evidence)}</dd></div><div><dt>Audit attempted</dt><dd>{formatNumber(m.companies_with_audit_attempts)}</dd></div></dl>
      </section>
      <section className="ov-report"><div className="ov-heading-group"><h3>Audit attempts</h3><MetricInfo label="About audit attempts">Recorded HTTP and browser audit attempts, including repeated attempts on the same business.</MetricInfo></div>
        <div className="ov-report-value">{days?formatNumber(days.reduce((sum,day)=>sum+day.audit_attempts,0)):'—'} <small>last {period} days</small></div>
        {days&&days.some(day=>day.audit_attempts>0)?<><div className="ov-audit-bars" role="img" aria-label={'Daily audit attempts: '+days.map(day=>day.day+': '+day.audit_attempts).join(', ')}>{days.map(day=><div key={day.day} title={formatDay(day.day)+': '+day.audit_attempts+' attempts'}><span style={{height:(day.audit_attempts/auditMax*100)+'%'}}/></div>)}</div><div className="ov-chart-dates"><span>{formatDay(days[0].day)}</span><span>{formatDay(days[days.length-1].day)}</span></div></>:<p className="ov-inline-empty">{days?'No attempts in this period.':'Historical activity unavailable.'}</p>}
      </section>
    </section>
  </>;
}

function BusinessReports({data,onCompany}: {data:OverviewData;onCompany:OverviewNavigation['onCompany']}) {
  const review = data.analytics?.review;
  const dispositions = review ? ([['Pending',review.pending],['Approved',review.approved],['Rejected',review.rejected],['Deferred',review.deferred]] as const) : [];
  return <div className="ov-record-grid">
    <section className="ov-records" aria-labelledby="ov-recent-title">
      <div className="ov-section-header"><h2 id="ov-recent-title">Recent businesses</h2></div>
      {data.recent_companies.length?<div className="ov-table-scroll" role="region" aria-label="Recent intelligence table" tabIndex={0}>
        <table><thead><tr><th scope="col">Business</th><th scope="col">Evidence</th><th scope="col">Last activity</th></tr></thead>
          <tbody>{data.recent_companies.map(c=><tr key={c.id}><th scope="row"><button className="ov-text-button" onClick={()=>onCompany(c.id,'Overview')}>{companyName(c)}</button><small title={c.website_url??undefined}>{domain(c.website_url)}</small></th>
            <td><span className={'ov-evidence-label'+(c.has_captured_audit_evidence?' has-evidence':'')}>{c.has_captured_audit_evidence?'Captured':'Not captured'}</span></td><td>{c.last_activity_at?<Timestamp value={c.last_activity_at} relativeTo={data.as_of}/>: 'Unknown'}</td></tr>)}</tbody>
        </table></div>:<p className="ov-inline-empty">No recent businesses.</p>}
    </section>
    <section className="ov-records ov-ranked" aria-labelledby="ov-opportunities-title">
      <div className="ov-section-header"><div className="ov-heading-group"><h2 id="ov-opportunities-title" tabIndex={-1}>Ranked opportunities</h2><MetricInfo label="About qualification scores">Provisional evidence rubric intervals, not sale probabilities. Open the dossier to inspect evidence.</MetricInfo></div></div>
      {data.qualification.ranked.length?<ul className="ov-opportunities">{data.qualification.ranked.map(o=><li key={o.id}>
        <div><button className="ov-text-button" aria-label={'Inspect opportunity: '+(o.business_name??'Unknown business')} onClick={()=>onCompany(o.company_id,'Opportunity')}>{o.business_name??'Unknown business'}</button><small className="ov-review-status"><span className={'ov-outcome ov-outcome-'+o.outcome}>{human(o.outcome)}</span><span>{o.review_disposition?human(o.review_disposition):'No review recorded'}</span></small></div>
        <div className="ov-score"><strong>{o.lower}–{o.upper}</strong><button className="ov-text-button ov-review-link" aria-label={'Review '+(o.business_name??'Unknown business')} onClick={()=>onCompany(o.company_id,'Review')}>Review</button></div>
      </li>)}</ul>:<p className="ov-inline-empty">No opportunities assessed yet.</p>}
      <details className="ov-review-disclosure"><summary>Review breakdown <Icon name="chevron"/></summary>
        <div className="ov-review-content">
          <div className="ov-heading-group"><p>{formatNumber(data.qualification.total)} stored opportunities</p><MetricInfo label="About opportunity review">Human decisions are separate from machine qualification. Saved or unsaved alone remains pending. The ranked list is not the complete review queue.</MetricInfo></div>
          {dispositions.length>0?<dl className="ov-data-list">{dispositions.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{formatNumber(value)}</dd></div>)}</dl>:<p className="ov-inline-empty">Full disposition breakdown unavailable.</p>}
        </div>
      </details>
    </section>
  </div>;
}

function RunList({runs,onRun}: {runs:RunSummary[];onRun:OverviewNavigation['onRun']}) {
  return <ul className="ov-opportunities">{runs.map(r=><li key={r.id}><div><strong>{r.business_name??'Unknown business'}</strong><small>{runNames[r.handler]} · {human(r.status)}{r.stop_reason?' · '+human(r.stop_reason):''}</small></div><button className="ov-text-button" aria-label={'Open run '+r.id} onClick={()=>onRun(r.company_id,r.id,r.handler)}>Inspect <Icon name="chevron"/></button></li>)}</ul>;
}

function OperationalDetails({data,onCompany,onRun}: {data:OverviewData;onCompany:OverviewNavigation['onCompany'];onRun:OverviewNavigation['onRun']}) {
  const [open,setOpen] = useState(false);
  const m = data.metrics;
  const actions = data.recent_companies.filter(c=>c.next_action!==null);
  return <section className="ov-operations" aria-label="Operations">
    <details className="overview-diagnostics" open={open} onToggle={e=>setOpen(e.currentTarget.open)}>
      <summary><Icon name="chevron"/>Recent runs and next actions</summary>
      {open&&<div className="ov-operations-content">
        {data.active_runs.length>0&&<section><h3>Active runs</h3><RunList runs={data.active_runs} onRun={onRun}/></section>}
        {data.recent_terminal_runs.length>0&&<section><h3>Recent terminal runs</h3><RunList runs={data.recent_terminal_runs} onRun={onRun}/></section>}
        {!data.active_runs.length&&!data.recent_terminal_runs.length&&<p>No recorded runs.</p>}
        {actions.length>0&&<section><h3>Next actions</h3><ul className="ov-opportunities">{actions.map(c=>c.next_action&&<li key={c.id}><div><strong>{companyName(c)}</strong><small>{actionNames[c.next_action]}</small></div><button className="ov-text-button" onClick={()=>onCompany(c.id,c.next_action?actionSections[c.next_action]:'Overview')}>Inspect</button></li>)}</ul></section>}
        <section><h3>Audit status</h3><dl className="ov-data-list">{([['HTTP',m.http],['Browser',m.browser]] as const).map(([label,counts])=><div key={label}><dt>{label} · {attemptCount(counts)} attempts</dt><dd>{counts.completed} completed · {counts.partial} partial · {counts.blocked} blocked · {counts.error} errors</dd></div>)}</dl></section>
      </div>}
    </details>
  </section>;
}

export function Overview({onDiscover,onOperations,onCompany,onRun,previewData}: OverviewNavigation & {previewData?:OverviewData}) {
  const [revision,setRevision] = useState(0);
  const [lastData,setLastData] = useState<OverviewData|null>(null);
  const [result,setResult] = useState<{revision:number;data:OverviewData}|{revision:number;error:true}|null>(null);
  useEffect(()=>{
    if(previewData) return;
    const controller = new AbortController();
    getOverview(controller.signal).then(data=>{if(!controller.signal.aborted){setLastData(data);setResult({revision,data});}}).catch(()=>{if(!controller.signal.aborted)setResult({revision,error:true});});
    return ()=>controller.abort();
  },[revision,previewData]);
  const current = previewData?{revision,data:previewData}:result?.revision===revision?result:null;
  const data = current&&'data' in current?current.data:lastData;
  const stale = !!(current&&'error' in current&&data);
  const empty = data?.metrics.businesses===0;
  const refresh = ()=>setRevision(n=>n+1);
  return <main className="overview-page" aria-busy={!current}>
    <header className="ov-header"><div className="ov-page-heading"><h1>Overview</h1>{previewData?<span className="ov-preview-label" role="note" title={'Sample date: '+previewData.as_of}>Fictional data · read-only · not your workspace</span>:data&&!empty&&<small>{stale?'Last successful update':'Updated'} <Timestamp value={data.as_of}/></small>}</div><div className="ov-header-actions">{previewData?<a className="ov-exit-preview" href="/?view=overview">Exit preview <Icon name="arrow"/></a>:<button className="ov-secondary ov-refresh" onClick={refresh} disabled={!current} aria-label="Refresh" title="Refresh" data-refreshing={!current&&!!data}><Icon name="refresh"/></button>}{!empty&&!previewData&&<button className="ov-primary" onClick={onDiscover}>Open Discover <Icon name="arrow"/></button>}</div></header>
    {!current&&data&&<span className="ov-sr-only" role="status">Refreshing overview</span>}
    {!current&&!data&&<div className="ov-loading" role="status"><span>Loading overview…</span><div/><div/></div>}
    {current&&'error' in current&&<section className="ov-refresh-error" role="alert"><div><h2>{stale?'Refresh failed':'Overview unavailable'}</h2><p>{stale?'Showing the last successful snapshot.':'The workspace could not be loaded.'}</p></div><button className="ov-secondary" onClick={refresh}>Retry</button></section>}
    {data&&<>
      {empty?<EmptyWorkspace onDiscover={onDiscover}/>:<><Analytics data={data} onOperations={onOperations}/><BusinessReports data={data} onCompany={onCompany}/><OperationalDetails data={data} onCompany={onCompany} onRun={onRun}/></>}
    </>}
  </main>;
}
