module.exports = async function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const { name, address, website } = req.body || {};
  if (website) return res.status(400).end();
  if (typeof name !== 'string' || !name.trim() || name.length > 150 ||
      typeof address !== 'string' || !address.trim() || address.length > 1500) return res.status(400).end();
  const { GUEST_SHEET_WEBHOOK, GUEST_SHEET_SECRET } = process.env;
  if (!GUEST_SHEET_WEBHOOK || !GUEST_SHEET_SECRET) return res.status(503).end();
  try {
    const response = await fetch(GUEST_SHEET_WEBHOOK, {
      method: 'POST', body: JSON.stringify({type:'card-request', name:name.trim(), address:address.trim(), secret:GUEST_SHEET_SECRET})
    });
    if (!response.ok || !(await response.json()).ok) return res.status(502).end();
    return res.status(204).end();
  } catch { return res.status(502).end(); }
};
