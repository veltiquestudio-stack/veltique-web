// Shared PayPal helpers (server only). Secrets come from Vercel environment variables.
const PRODUCTS = {
  'web-starter': { price: '20.00', name: { es: 'Curso Web Starter', en: 'Web Starter course' }, items: ['course'] }
  // Courses are added here when their content is ready:
  // 'web-starter': { price: '20.00', ... }, 'responsive-pro': { price: '39.00', ... }
};
const base = () => (process.env.PAYPAL_MODE === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com');
async function token() {
  const id = process.env.PAYPAL_CLIENT_ID, secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!id || !secret) throw new Error('not_configured');
  const r = await fetch(base() + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(id + ':' + secret).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials'
  });
  const j = await r.json();
  if (!r.ok) throw new Error('auth_failed');
  return j.access_token;
}
async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  return {};
}
module.exports = { PRODUCTS, base, token, body };
