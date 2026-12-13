const { check, ITEMS, secret } = require('./_access');
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!secret()) return res.status(503).json({ ok: false, error: 'not_configured' });
  const k = (req.query && req.query.k) || '';
  if (k === 'owner:' + (process.env.ADMIN_PASSWORD || '\u0000')) return res.status(200).json({ ok: true, owner: true, items: ITEMS, name: 'Dueño' });
  const d = check(k);
  if (!d) return res.status(401).json({ ok: false });
  res.status(200).json({ ok: true, items: d.p, name: d.n });
};
