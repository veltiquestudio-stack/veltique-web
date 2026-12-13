const { PRODUCTS, base, token, body } = require('./_paypal');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    const { item } = await body(req);
    const p = PRODUCTS[item];
    if (!p) return res.status(400).json({ error: 'unknown_item' });
    // The price is decided here on the server, never by the browser.
    const r = await fetch(base() + '/v2/checkout/orders', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + (await token()), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{ reference_id: item, description: 'VELTIQUE · ' + p.name.es, amount: { currency_code: 'USD', value: p.price } }],
        application_context: { brand_name: 'VELTIQUE', shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW' }
      })
    });
    const j = await r.json();
    if (!r.ok) return res.status(502).json({ error: 'paypal_create_failed' });
    res.status(200).json({ id: j.id });
  } catch (e) {
    res.status(e.message === 'not_configured' ? 503 : 500).json({ error: e.message });
  }
};
