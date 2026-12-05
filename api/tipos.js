// api/tipos.js — MEJORA 5A
// Usa el modelo de _db.js, ya no regresa tipos falsos

import { connectDB, TipoProveedor } from './_db.js';

export default async function handler(req, res){
  await connectDB();

  if(req.method === 'GET'){
    const tipos = await TipoProveedor.find().sort({ nombre: 1 });
    // Si no hay tipos, regresa [] vacío, ya no inventa 5 tipos falsos
    return res.status(200).json(tipos);
  }

  if(req.method === 'POST'){
    try{
      const { nombre, descripcion, color } = req.body || {};
      if(!nombre) return res.status(400).json({ error: 'nombre requerido' });
      const nombreNorm = nombre.toLowerCase().trim();
      const colorFinal = (color || nombreNorm).toLowerCase().trim();

      const existe = await TipoProveedor.findOne({ nombre: nombreNorm });
      if(existe){
        existe.color = colorFinal;
        if(descripcion !== undefined) existe.descripcion = descripcion;
        await existe.save();
        return res.status(200).json(existe);
      }
      const nuevo = await TipoProveedor.create({
        nombre: nombreNorm,
        descripcion: (descripcion || '').trim(),
        color: colorFinal
      });
      return res.status(201).json(nuevo);
    }catch(e){
      if(e.code === 11000){
        const existente = await TipoProveedor.findOne({ nombre: (req.body.nombre || '').toLowerCase().trim() });
        return res.status(200).json(existente);
      }
      return res.status(500).json({ error: e.message });
    }
  }

  if(req.method === 'PUT'){
    try{
      const { id } = req.query;
      if(!id) return res.status(400).json({ error: 'Falta id' });
      const { nombre, descripcion, color } = req.body || {};

      // Busca por _id real, y si no es ObjectId, busca por nombre
      let doc = null;
      try{ doc = await TipoProveedor.findById(id); }catch{ doc = null; }
      if(!doc) doc = await TipoProveedor.findOne({ nombre: id });

      if(!doc) return res.status(404).json({ error: 'Tipo no encontrado' });
      if(nombre) doc.nombre = nombre.toLowerCase().trim();
      if(descripcion !== undefined) doc.descripcion = descripcion;
      if(color) doc.color = color.toLowerCase().trim();
      await doc.save();
      return res.status(200).json(doc);
    }catch(e){ return res.status(500).json({ error: e.message }); }
  }

  if(req.method === 'DELETE'){
    try{
      const { id } = req.query;
      if(!id) return res.status(400).json({ error: 'falta id' });
      let borrado = null;
      try{ borrado = await TipoProveedor.findByIdAndDelete(id); }catch{ borrado = null; }
      if(!borrado) await TipoProveedor.findOneAndDelete({ nombre: id });
      return res.json({ ok: true });
    }catch(e){ return res.status(500).json({ error: e.message }); }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}