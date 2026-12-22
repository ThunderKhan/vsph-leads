import {useEffect, useRef, useState} from 'react';
import {busy, liveEnabled, rateLimited, runFailed, searchLive, type LiveLead} from './liveApi';

const fields = {website: 'Website', email: 'Email', phone: 'Phone', person: 'Contact', role: 'Role', linkedin: 'LinkedIn', instagram: 'Instagram', size: 'Size'} as const;

export function LiveDiscovery({preview, visible}: {preview: boolean; visible: boolean}) {
  const [ready, setReady] = useState<'checking' | 'enabled' | 'disabled' | 'error'>('checking');
  const [query, setQuery] = useState('');
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');
  const [leads, setLeads] = useState<LiveLead[] | null>(null);
  const pending = useRef<AbortController | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!visible) return;
    heading.current?.focus({preventScroll: true});
    if (preview) return;
    const controller = new AbortController();
    setReady('checking');
    liveEnabled(controller.signal).then(enabled => {
      if (!controller.signal.aborted) setReady(enabled ? 'enabled' : 'disabled');
    }).catch(() => {if (!controller.signal.aborted) setReady('error');});
    return () => controller.abort();
  }, [preview, visible]);
  useEffect(() => () => pending.current?.abort(), []);

  const term = query.trim();
  const canRun = !preview && ready === 'enabled' && !running && term.length >= 3 && term.length <= 240;
  async function run() {
    if (!canRun || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    setRunning(true); setLeads(null); setError('');
    try {
      const rows = await searchLive(term, controller.signal);
      if (!controller.signal.aborted) setLeads(rows);
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error && (reason.message === rateLimited || reason.message === busy) ? reason.message : runFailed);
    } finally {
      if (!controller.signal.aborted) setRunning(false);
      pending.current = null;
    }
  }

  return <section className="search-panel live-discovery" aria-label="Live discovery">
    <h3 tabIndex={-1} ref={heading}>Live discovery</h3>
    <p>Find businesses on the public web. Results stay in this view; they are not added to stored businesses.</p>
    <form onSubmit={e => {e.preventDefault(); void run();}}>
      <label htmlFor="live-discovery-query">Research query</label>
      <div className="search-row"><input id="live-discovery-query" autoComplete="off" placeholder="Dental clinics in Mumbai"
        minLength={3} maxLength={240} value={query} disabled={running} onChange={e => {setQuery(e.target.value); setLeads(null); setError('');}}/>
        <button type="submit" disabled={!canRun}>Find leads</button></div>
    </form>
    <p className="discover-scope" role="status">{preview ? 'Live discovery is unavailable in preview.' : ready === 'checking' ? 'Checking live discovery…' :
      ready === 'disabled' ? 'Live discovery is not enabled on this server.' : ready === 'error' ? 'Could not check the local research service.' :
      'Uses the server-configured Groq model. Submit only public business search terms.'}</p>
    {running && <p role="status">Searching public sources…</p>}
    {error && <p role="alert" className="notice">{error}</p>}
    {leads !== null && <div><p role="status">{leads.length ? leads.length + (leads.length === 1 ? ' lead with source evidence' : ' leads with source evidence') : 'No leads with source evidence found.'}</p>
      {leads.length > 0 && <ul className="live-lead-list">{leads.map((lead, index) => <li key={lead.source_url + '/' + index}>
        <h4>{lead.name}</h4>{lead.location && <p>{lead.location}</p>}
        <dl>{(Object.keys(fields) as (keyof typeof fields)[]).map(key => lead[key] && <div key={key}><dt>{fields[key]}</dt><dd>{lead[key]}</dd></div>)}</dl>
        <a href={lead.source_url} target="_blank" rel="noopener noreferrer">View source</a>
      </li>)}</ul>}
    </div>}
  </section>;
}
