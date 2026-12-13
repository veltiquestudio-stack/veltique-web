const { make, secret } = require('./_access');
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || !secret()) return res.status(503).json({ error: 'not_configured' });
  if (b.password !== pw) return res.status(401).json({ error: 'bad_password' });
  const items = Array.isArray(b.items) && b.items.length ? b.items : ['course'];
  res.status(200).json({ token: make(items, b.name) });
};
