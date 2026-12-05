export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  try {
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'solo POST' });
    const pass = ((req.body || {}).password || '').toString();
    if (!pass) return res.status(400).json({ ok: false, error: 'sin password' });
    const candidates = ['Dagal2026DBProveeñ', process.env.APP_PASSWORD, process.env.SITE_PASSWORD].filter(Boolean);
    if (candidates.includes(pass)) return res.status(200).json({ ok: true });
    return res.status(401).json({ ok: false, error: 'incorrecta' });
  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message });
  }
}
