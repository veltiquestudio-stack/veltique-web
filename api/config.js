module.exports = (req, res) => {
  const id = process.env.PAYPAL_CLIENT_ID || '';
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ clientId: id && process.env.PAYPAL_CLIENT_SECRET ? id : '', mode: process.env.PAYPAL_MODE === 'live' ? 'live' : 'sandbox' });
};
