import {useEffect, useState} from 'react';

type Scenario = 'fictional' | 'public_observation';
type Mobile = 'not_tested' | 'overflow_observed' | 'no_overflow_observed';
type Enquiry = 'not_checked' | 'visible' | 'not_observed';
type DemoStatus = {enabled: boolean; credential_present: boolean; model: string};
type DemoResult = {model: string; scenario: Scenario; assessment: {finding: string; service: string; sales_intent: string}; matches_expected: boolean; elapsed_ms: number; total_tokens: number | null};
const endpoint = '/api/provider-settings/groq-demo';

export function GroqDemo() {
  const [status, setStatus] = useState<DemoStatus | null>(null);
  const [result, setResult] = useState<DemoResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [scenario, setScenario] = useState<Scenario>('fictional');
  const [company, setCompany] = useState('');
  const [mobile, setMobile] = useState<Mobile>('not_tested');
  const [enquiry, setEnquiry] = useState<Enquiry>('not_checked');
  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, {signal: controller.signal, cache: 'no-store'})
      .then(r => {if (!r.ok) throw Error(); return r.json();})
      .then((s: DemoStatus) => {if (!controller.signal.aborted) setStatus(s);})
      .catch(() => {if (!controller.signal.aborted) setError('Groq demo status unavailable.');});
    return () => controller.abort();
  }, []);
  async function run() {
    if (busy || !status?.enabled || !status.credential_present) return;
    if (!window.confirm('Send the selected fictional or anonymized observation categories to Groq? This is a real API request and may incur usage charges. No company name, URL or workspace record is sent.')) return;
    setBusy(true); setError(''); setResult(null);
    try {
      const session = await fetch('/api/session', {cache:'no-store'});
      if (!session.ok) throw Error('Local session unavailable.');
      const {csrf_token} = await session.json();
      const response = await fetch(endpoint, {method:'POST', cache:'no-store',
        headers:{'Content-Type':'application/json','X-CSRF-Token':csrf_token},
        body:JSON.stringify({confirmed:true, scenario, mobile: scenario === 'fictional' ? 'not_tested' : mobile, enquiry: scenario === 'fictional' ? 'not_checked' : enquiry})});
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const code = body?.error?.code;
        throw Error(typeof code === 'string' ? 'Groq request failed: ' + code : 'Groq request failed.');
      }
      setResult(await response.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Groq request failed.');
    } finally {setBusy(false);}
  }
  return <section className="provider-panel" aria-label="Groq live demo" aria-busy={busy}>
    <h3>Groq — live inference demo</h3>
    <p>One real structured model call on fictional or manually reviewed public evidence. No automated crawling or campaign execution. Only anonymous observation categories are sent.</p>
    <p>Model: {status?.model ?? 'openai/gpt-oss-20b'}. Key: {status?.credential_present ? 'present' : 'not detected'}. Authorization: {status?.enabled ? 'enabled' : 'disabled'}.</p>
    <label htmlFor="groq-scenario">Evidence source</label>
    <select id="groq-scenario" value={scenario} disabled={busy} onChange={e => {setScenario(e.target.value as Scenario); setResult(null);}}>
      <option value="fictional">Fictional fixture</option><option value="public_observation">Real business — manual public evidence</option>
    </select>
    {scenario === 'fictional' ? <p>Fictional evidence: horizontal mobile overflow at 390px; no buying request or budget known.</p> : <>
      <p>Open the public website separately. This panel does not fetch or audit it. Record only actual observations.</p>
      <label htmlFor="groq-company">Business name or website (optional, local display only)</label>
      <input id="groq-company" value={company} maxLength={200} disabled={busy} onChange={e => {setCompany(e.target.value); setResult(null);}}/>
      <label htmlFor="groq-mobile">Horizontal document overflow at 390px</label>
      <select id="groq-mobile" value={mobile} disabled={busy} onChange={e => {setMobile(e.target.value as Mobile); setResult(null);}}>
        <option value="not_tested">Not tested</option><option value="overflow_observed">Observed overflow</option><option value="no_overflow_observed">No overflow observed</option>
      </select>
      <label htmlFor="groq-enquiry">Visible enquiry or contact link</label>
      <select id="groq-enquiry" value={enquiry} disabled={busy} onChange={e => {setEnquiry(e.target.value as Enquiry); setResult(null);}}>
        <option value="not_checked">Not checked</option><option value="visible">Visible</option><option value="not_observed">Not observed on inspected page</option>
      </select>
      <p>The local business label is not transmitted or saved. Purchase intent and budget remain unknown.</p>
    </>}
    <button type="button" disabled={busy || !status?.enabled || !status.credential_present} onClick={() => void run()}>{busy ? 'Request in progress…' : scenario === 'fictional' ? 'Test Groq with fictional evidence' : 'Analyze public observations with Groq'}</button>
    {error && <p role="alert">{error}</p>}
    {result && <div role="status">
      {result.scenario === 'public_observation' && <p>Manual public evidence assessment{company ? ' — ' + company : ''}. Scope: mobile overflow check only; not a full audit or qualified lead.</p>}
      <p>{result.matches_expected ? 'Live response matches expected evidence labels.' : 'Live response differs from expected evidence labels; review required.'}</p>
      <dl><dt>Finding</dt><dd>{result.assessment.finding}</dd><dt>Possible service</dt><dd>{result.assessment.service}</dd><dt>Sales intent</dt><dd>{result.assessment.sales_intent}</dd><dt>Elapsed</dt><dd>{result.elapsed_ms} ms</dd><dt>Reported total tokens</dt><dd>{result.total_tokens ?? 'Unknown'}</dd></dl>
    </div>}
    <p>Campaigns still use recorded research and mocked providers. This test does not establish production readiness.</p>
  </section>;
}
