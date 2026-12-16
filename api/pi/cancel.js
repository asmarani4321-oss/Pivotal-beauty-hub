// api/pi/cancel.js - cancels a stuck payment with no txid
export default async function handler(req, res) {
  // CORS for Pi Browser
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { paymentId } = req.body || {};
    if (!paymentId) return res.status(400).json({ error: 'Missing paymentId' });

    const PI_API_KEY = process.env.PI_API_KEY;
    if (!PI_API_KEY) return res.status(500).json({ error: 'Missing PI_API_KEY on server' });

    // Pi Platform API - cancel payment
    // Testnet uses same endpoint, sandbox is handled by Pi.init on frontend
    const r = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/cancel`, {
      method: 'POST',
      headers: {
        'Authorization': `Key ${PI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await r.text();
    if (!r.ok) {
      console.log('Pi cancel failed', r.status, data);
      return res.status(r.status).json({ error: 'Pi cancel failed', details: data.slice(0, 500) });
    }

    return res.status(200).json({ success: true, paymentId });
  } catch (e) {
    console.log('Cancel error', e);
    return res.status(500).json({ error: e.message });
  }
}
