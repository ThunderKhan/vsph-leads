const endpoint = '/api/discovery/live';

const contactFields = ['location', 'website', 'phone', 'email', 'person', 'role', 'linkedin', 'instagram', 'size'] as const;
export type LiveLead = {name: string; source_url: string} & Partial<Record<typeof contactFields[number], string | null>>;
const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

function webUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password;
  } catch { return false; }
}

const isLead = (value: unknown): value is LiveLead => record(value) && typeof value.name === 'string' && Boolean(value.name.trim()) &&
  webUrl(value.source_url) && contactFields.every(key => value[key] == null || typeof value[key] === 'string');

export async function liveEnabled(signal: AbortSignal): Promise<boolean> {
  const r = await fetch(endpoint, {signal, cache: 'no-store', redirect: 'error'});
  if (!r.ok) throw new Error();
  const value: unknown = await r.json();
  if (!record(value) || typeof value.enabled !== 'boolean') throw new Error();
  return value.enabled;
}

export const rateLimited = 'The provider rate limit was reached. Try again later.';
export const busy = 'Another live search is running. Try again once it finishes.';
export const runFailed = 'Live discovery did not finish. Check the local research service before trying again.';
export async function searchLive(query: string, signal: AbortSignal): Promise<LiveLead[]> {
  const session = await fetch('/api/session', {signal, cache: 'no-store', redirect: 'error'});
  if (!session.ok) throw new Error(runFailed);
  const token: unknown = await session.json();
  if (!record(token) || typeof token.csrf_token !== 'string' || !token.csrf_token) throw new Error(runFailed);
  const r = await fetch(endpoint, {method: 'POST', signal, redirect: 'error', cache: 'no-store',
    headers: {'Content-Type': 'application/json', 'X-CSRF-Token': token.csrf_token}, body: JSON.stringify({query})});
  if (!r.ok) throw new Error(r.status === 429 ? busy : runFailed);
  const value: unknown = await r.json();
  if (!record(value) || value.status !== 'completed' || !Array.isArray(value.leads) || !value.leads.every(isLead)) {
    throw new Error(record(value) && value.status === 'failed' && value.reason === 'provider_rate_limited' ? rateLimited : runFailed);
  }
  return value.leads;
}
