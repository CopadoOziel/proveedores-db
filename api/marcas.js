// api/marcas.js — MEJORA 5B
// Escapa el regex para que no se rompa con ( * + etc.

import { connectDB, 【entity-Marca¦canonical_name=Marca】 } from './_db.js';

function escapeRegex(s){
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default async function handler(req, res){
  await connectDB();

  if (req.method === 'GET'){
    const marcas = await 【entity-Marca¦canonical_name=Marca】.find().sort({ nombreMarca: 1 });
    return res.status(200).json(marcas);
  }

  if (req.method === 'POST'){
    try{
      const { nombreMarca, categoria, pais } = req.body || {};
      if(!nombreMarca) return res.status(400).json({ error: 'nombreMarca requerido' });

      const nombreLimpio = nombreMarca.trim();
      // Búsqueda exacta sin que se rompa con caracteres especiales
      const existe = await Marca.findOne({
        nombreMarca: { $regex: `^${escapeRegex(nombreLimpio)}$`, $options: 'i' }
      });
      if(existe) return res.status(200).json(existe);

      const nueva = await Marca.create({
        nombreMarca: nombreLimpio,
        categoria: (categoria || 'General').trim(),
        pais: (pais || '').trim()
      });
      return res.status(201).json(nueva);
    }catch(e){ return res.status(500).json({ error: e.message }); }
  }

  if (req.method === 'PUT'){
    try{
      const { id } = req.query;
      if(!id) return res.status(400).json({ error: 'Falta id' });
      const { nombreMarca, categoria, pais } = req.body || {};
      const update = {};
      if(nombreMarca !== undefined) update.nombreMarca = nombreMarca.trim();
      if(categoria !== undefined) update.categoria = categoria.trim();
      if(pais !== undefined) update.pais = pais.trim();
      const updated = await Marca.findByIdAndUpdate(id, update, { new: true });
      return res.status(200).json(updated);
    }catch(e){ return res.status(500).json({ error: e.message }); }
  }

  if (req.method === 'DELETE'){
    try{
      const { id } = req.query;
      if(!id) return res.status(400).json({ error: 'Falta id' });
      await Marca.findByIdAndDelete(id);
      return res.status(200).json({ ok: true });
    }catch(e){ return res.status(500).json({ error: e.message }); }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}