// The development proxy must not turn a cross-origin browser request into
// a trusted backend request. Validate raw headers before any proxy rewriting.
const hosts = new Set(['localhost:5173', '127.0.0.1:5173']);
export const backendOrigin = 'http://127.0.0.1:8765';

export function validDevRequest(rawHeaders) {
  const values = name => rawHeaders.flatMap((value,index) =>
    index % 2 === 0 && value.toLowerCase() === name ? [rawHeaders[index+1]] : []);
  const host = values('host');
  const origin = values('origin');
  const site = values('sec-fetch-site');
  return host.length === 1 && hosts.has(host[0]) &&
    (origin.length === 0 || (origin.length === 1 && origin[0] === 'http://' + host[0])) &&
    site.length <= 1 && !site.some(value => value === 'cross-site' || value === 'same-site');
}
