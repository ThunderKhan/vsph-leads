import {useEffect, useState} from 'react';

type DemoStatus = {enabled: boolean; credential_present: boolean; model: string};
type DemoResult = {model: string; assessment: {finding: string; service: string; sales_intent: string}; matches_expected: boolean; elapsed_ms: number; total_tokens: number | null};
const endpoint = '/api/provider-settings/groq-demo';

export function GroqDemo() {
  const [status, setStatus] = useState<DemoStatus | null>(null);
  const [result, setResult] = useState<DemoResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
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
    if (!window.confirm('Send one fictional website observation to Groq? This is a real API request and may incur usage charges. No stored business data is sent.')) return;
    setBusy(true); setError(''); setResult(null);
    try {
      const session = await fetch('/api/session', {cache:'no-store'});
      if (!session.ok) throw Error('Local session unavailable.');
      const {csrf_token} = await session.json();
      const response = await fetch(endpoint, {method:'POST', cache:'no-store',
        headers:{'Content-Type':'application/json','X-CSRF-Token':csrf_token},
        body:JSON.stringify({confirmed:true})});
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
    <p>One real structured model call using a fixed fictional website observation. Separate from campaign execution. No stored business data or tools are sent.</p>
    <p>Model: {status?.model ?? 'openai/gpt-oss-20b'}. Key: {status?.credential_present ? 'present' : 'not detected'}. Authorization: {status?.enabled ? 'enabled' : 'disabled'}.</p>
    <p>Fictional evidence: horizontal mobile overflow at 390px; no buying request or budget known.</p>
    <button type="button" disabled={busy || !status?.enabled || !status.credential_present} onClick={() => void run()}>{busy ? 'Request in progress…' : 'Test Groq with fictional evidence'}</button>
    {error && <p role="alert">{error}</p>}
    {result && <div role="status">
      <p>{result.matches_expected ? 'Live response matches expected fixture labels.' : 'Live response differs from expected fixture labels; review required.'}</p>
      <dl><dt>Finding</dt><dd>{result.assessment.finding}</dd><dt>Possible service</dt><dd>{result.assessment.service}</dd><dt>Sales intent</dt><dd>{result.assessment.sales_intent}</dd><dt>Elapsed</dt><dd>{result.elapsed_ms} ms</dd><dt>Reported total tokens</dt><dd>{result.total_tokens ?? 'Unknown'}</dd></dl>
    </div>}
    <p>Campaigns still use recorded research and mocked providers. This test does not establish production readiness.</p>
  </section>;
}
