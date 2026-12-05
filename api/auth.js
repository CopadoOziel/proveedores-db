// api/auth.js — MEJORA 2
// Ya no tiene contraseña en texto plano.
// Usa AppConfig (hash + salt) en MongoDB y regresa el token que espera index.html

import { connectDB, AppConfig } from './_db.js';
import crypto from 'crypto';

function verifyPassword(password, hashGuardado, saltGuardado) {
  // Soporta salt en hex o en base64 / texto
  let saltBuf;
  try {
    // Si es hex válido, úsalo como hex
    if (/^[0-9a-fA-F]+$/.test(saltGuardado) && saltGuardado.length % 2 === 0) {
      saltBuf = Buffer.from(saltGuardado, 'hex');
    } else {
      saltBuf = Buffer.from(saltGuardado, 'base64');
      // Si no era base64, cae a texto plano
      if (!saltBuf.length) saltBuf = Buffer.from(saltGuardado);
    }
  } catch {
    saltBuf = Buffer.from(saltGuardado);
  }

  const hashCalculado = crypto.scryptSync(password, saltBuf, 64).toString('hex');

  // Comparación segura, sin que falle si tienen largo distinto
  const a = Buffer.from(hashCalculado);
  const b = Buffer.from(hashGuardado);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'solo POST' });

    const pass = ((req.body || {}).password || '').toString();
    if (!pass) return res.status(400).json({ ok: false, error: 'sin password' });

    await connectDB();

    // Busca tu contraseña guardada en appConfig
    const config = await AppConfig.findOne({ clave: 'site_password' })
      || await AppConfig.findOne({ clave: 'password' })
      || await AppConfig.findOne({});

    if (!config || !config.hash || !config.salt) {
      return res.status(500).json({ ok: false, error: 'No hay contraseña configurada en appConfig' });
    }

    const ok = verifyPassword(pass, config.hash, config.salt);
    if (!ok) return res.status(401).json({ ok: false, error: 'incorrecta' });

    // Token que index.html guarda en sessionStorage por 8h
    const token = crypto.randomBytes(32).toString('hex');
    return res.status(200).json({ ok: true, token });

  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message });
  }
}