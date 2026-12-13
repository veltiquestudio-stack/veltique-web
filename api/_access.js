const crypto = require('crypto');
const ITEMS = ['course', 'project'];
const secret = () => process.env.ACCESS_SECRET || '';
const b64 = s => Buffer.from(s).toString('base64url');
const sign = data => crypto.createHmac('sha256', secret()).update(data).digest('base64url').slice(0, 32);
function make(items, name) {
  const data = b64(JSON.stringify({ p: items.filter(x => ITEMS.includes(x)), n: String(name || '').slice(0, 60), i: Date.now() }));
  return data + '.' + sign(data);
}
function check(tok) {
  if (!secret() || typeof tok !== 'string' || !tok.includes('.')) return null;
  const [data, sig] = tok.split('.');
  const good = sign(data);
  if (!sig || sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  try { return JSON.parse(Buffer.from(data, 'base64url').toString()); } catch (e) { return null; }
}
module.exports = { make, check, ITEMS, secret };
