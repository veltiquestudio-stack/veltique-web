const { PRODUCTS, base, token, body } = require('./_paypal');
const access = require('./_access');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    const { orderID } = await body(req);
    if (!/^[A-Z0-9]{8,40}$/.test(orderID || '')) return res.status(400).json({ error: 'bad_order' });
    const auth = { Authorization: 'Bearer ' + (await token()), 'Content-Type': 'application/json' };
    let r = await fetch(base() + '/v2/checkout/orders/' + orderID + '/capture', { method: 'POST', headers: auth });
    let j = await r.json();
    // If it was already captured (e.g. page refreshed), read the order instead of charging again.
    if (!r.ok && j && j.details && j.details.some(d => d.issue === 'ORDER_ALREADY_CAPTURED')) {
      r = await fetch(base() + '/v2/checkout/orders/' + orderID, { headers: auth }); j = await r.json();
    }
    if (!r.ok) return res.status(402).json({ error: 'not_paid' });
    const unit = (j.purchase_units || [])[0] || {};
    const cap = ((unit.payments || {}).captures || [])[0] || {};
    const item = unit.reference_id, p = PRODUCTS[item];
    const amount = (cap.amount || unit.amount || {});
    // Deliver only when PayPal confirms the money arrived, for the right product and the right price.
    const paid = j.status === 'COMPLETED' && cap.status === 'COMPLETED' && p && amount.currency_code === 'USD' && amount.value === p.price;
    if (!paid) return res.status(402).json({ error: 'not_paid', status: cap.status || j.status });
    const payer = j.payer || {};
    res.status(200).json({
      ok: true, item, orderId: j.id, captureId: cap.id,
      email: payer.email_address || '', name: ((payer.name || {}).given_name || ''),
      booking: process.env.BOOKING_URL || '',
      access: access.secret() ? '/area/?k=' + encodeURIComponent(access.make(p.items || ['course'], ((payer.name || {}).given_name || ''))) : ''
    });
  } catch (e) {
    res.status(e.message === 'not_configured' ? 503 : 500).json({ error: e.message });
  }
};
