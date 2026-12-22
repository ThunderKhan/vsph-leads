import {useEffect, useRef, useState} from 'react';
import {Icon} from '../ui/Icon';
import {busy, liveEnabled, rateLimited, runFailed, searchLive, type LiveLead} from './liveApi';

const fields = {website: 'Website', email: 'Email', phone: 'Phone', person: 'Contact', role: 'Role', linkedin: 'LinkedIn', instagram: 'Instagram', size: 'Size'} as const;
type Result = {query: string; leads: LiveLead[]};

function LeadRow({lead}: {lead: LiveLead}) {
  const host = new URL(lead.source_url).hostname;
  const details = (Object.keys(fields) as (keyof typeof fields)[]).filter(key => lead[key]);
  return <li>
    <div className="live-lead-identity"><h4>{lead.name}</h4>{lead.location && <p>{lead.location}</p>}</div>
    <a className="live-source" href={lead.source_url} target="_blank" rel="noopener noreferrer" aria-label={'Source: '+host+' for '+lead.name+' (opens in new tab)'}><Icon name="evidence"/>{host}</a>
    {details.length>0 && <details className="live-lead-more"><summary>Business details</summary><dl>{details.map(key=><div key={key}><dt>{fields[key]}</dt><dd>{lead[key]}</dd></div>)}</dl></details>}
  </li>;
}

export function LiveDiscovery({preview, visible, seed}: {preview: boolean; visible: boolean; seed: {text:string}|null}) {
  const [ready, setReady] = useState<'checking' | 'enabled' | 'disabled' | 'error'>('checking');
  const [check, setCheck] = useState(0);
  const [query, setQuery] = useState(seed?.text??'');
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<Result|null>(null);
  const pending = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastSeed = useRef(seed);

  useEffect(()=>{
    if(seed && seed!==lastSeed.current){setQuery(seed.text);setError('');}
    lastSeed.current=seed;
  },[seed]);
  useEffect(()=>{if(visible)heading.current?.focus({preventScroll:true});},[visible]);
  useEffect(() => {
    if (!visible || preview) return;
    const controller = new AbortController();
    setReady('checking');
    liveEnabled(controller.signal).then(enabled => {
      if (!controller.signal.aborted) setReady(enabled ? 'enabled' : 'disabled');
    }).catch(() => {if (!controller.signal.aborted) setReady('error');});
    return () => controller.abort();
  }, [preview, visible, check]);
  useEffect(() => () => pending.current?.abort(), []);

  const term = query.trim();
  const canRun = !preview && ready === 'enabled' && !running && term.length >= 3 && term.length <= 240;
  async function run() {
    if (!canRun || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setRunning(true); setError('');
    try {
      const leads = await searchLive(term, controller.signal);
      if (!controller.signal.aborted) setResult({query:term,leads});
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error && (reason.message === rateLimited || reason.message === busy) ? reason.message : runFailed);
    } finally {
      if (!controller.signal.aborted) setRunning(false);
      pending.current = null;
    }
  }

  return <section className="search-panel live-discovery" aria-label="Live discovery">
    <h2 tabIndex={-1} ref={heading}>Live discovery</h2>
    <p className="live-help">Research public businesses and inspect their sources. Results stay in this view, not in stored businesses.</p>
    <form onSubmit={e => {e.preventDefault(); void run();}}>
      <label htmlFor="live-discovery-query">Research query</label>
      <div className="search-row"><input id="live-discovery-query" autoComplete="off" placeholder="Dental clinics in Mumbai"
        aria-describedby="live-connection" minLength={3} maxLength={240} value={query} disabled={running} onChange={e=>{setQuery(e.target.value);setError('');}}/>
        <button type="submit" disabled={!canRun}>Find leads</button></div>
    </form>
    <p id="live-connection" className="live-connection" role="status">{preview ? 'Live discovery is unavailable in preview.' : ready==='checking' ? 'Checking live discovery…' :
      ready==='disabled' ? 'Live discovery is not enabled on this server.' : ready==='error' ? 'Could not check the local research service.' : 'Server provider: Groq. Use public business search terms only.'}</p>
    {!preview && (ready==='error'||ready==='disabled') && <button type="button" className="secondary live-retry" onClick={()=>setCheck(v=>v+1)}>Retry connection</button>}
    {running && <p role="status">Searching public sources for “{term}”…</p>}
    {error && <p role="alert" className="notice">{error}</p>}
    {result && <div className="live-results">
      <h3>Results for “{result.query}”</h3>
      <p role="status">{result.leads.length ? result.leads.length + (result.leads.length===1 ? ' lead with source evidence' : ' leads with source evidence') : 'No leads with source evidence found. Try a broader location or industry.'}</p>
      {result.leads.length>0 && <ul className="live-lead-list">{result.leads.map((lead,index)=><LeadRow key={lead.source_url+'/'+index} lead={lead}/>)}</ul>}
    </div>}
  </section>;
}
