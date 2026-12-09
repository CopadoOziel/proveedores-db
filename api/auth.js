import { getDb } from './_db.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Metodo no permitido' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const password = body.password || '';

    // 1. Primero intenta con la contraseña guardada en 【entity-MongoDB¦canonical_name=mongodb】 (colección config)
    try {
      const db = await getDb();
      const cfg = await db.collection('config').findOne({ key: 'app_password' });
      if (cfg && cfg.value) {
        if (password === cfg.value) return res.status(200).json({ ok: true });
        return res.status(401).json({ ok: false, reason: 'password-incorrecta' });
      }
    } catch (e) { console.error('auth config falló, uso respaldo:', e.message); }

    // 2. Respaldo si todavía no hay config en MongoDB
    if (password === 'Dagal2026DBProveeñ') return res.status(200).json({ ok: true });
    return res.status(401).json({ ok: false, reason: 'password-incorrecta' });
  } catch (e) {
    return res.status(500).json({ error: String(e.message) });
  }
}