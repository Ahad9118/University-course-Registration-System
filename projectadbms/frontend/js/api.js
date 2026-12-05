const API = 'http://localhost:5000/api';
async function req(method, path, body) {
  let r;
  try {
    r = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  } catch { throw new Error('Cannot reach backend. Is it running on port 5000?'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.success === false) throw new Error(j.message || 'Request failed');
  return j;
}
const api = {
  get: p => req('GET', '/' + p),
  post: (p, b) => req('POST', '/' + p, b),
  put: (p, b) => req('PUT', '/' + p, b),
  del: p => req('DELETE', '/' + p),
};
