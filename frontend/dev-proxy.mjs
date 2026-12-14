// The development proxy must not turn a cross-origin browser request into
// a trusted backend request. Validate raw headers before any proxy rewriting.
const hosts = new Set(['localhost:5173', '127.0.0.1:5173']);
export const backendOrigin = 'http://127.0.0.1:8765';

export function validDevRequest(rawHeaders,method,path) {
  const values = name => rawHeaders.flatMap((value,index) =>
    index % 2 === 0 && value.toLowerCase() === name ? [rawHeaders[index+1]] : []);
  const host = values('host');
  const origin = values('origin');
  const site = values('sec-fetch-site');
  // A normal top-level link may come from another site. Allow only document
  // GET navigation to the two UI entrypoints; never extend this to /api.
  const navigation = method === 'GET' && typeof path === 'string' &&
    ['/', '/preview', '/preview/'].includes(path.split('?')[0]) &&
    origin.length === 0 && values('sec-fetch-mode').join() === 'navigate' &&
    values('sec-fetch-dest').join() === 'document' &&
    values('sec-fetch-mode').length === 1 && values('sec-fetch-dest').length === 1;
  return host.length === 1 && hosts.has(host[0]) &&
    (origin.length === 0 || (origin.length === 1 && origin[0] === 'http://' + host[0])) &&
    site.length <= 1 && (navigation || !site.some(value => value === 'cross-site' || value === 'same-site'));
}
