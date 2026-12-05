// api/proveedores.js — MEJORA 3
// Ya guarda contactos + catalogoPDF + catalogoURL
// PUT filtrado, ya no sobreescribe _id

import { connectDB, Proveedor } from './_db.js';

function limpiarContactos(contactos) {
  if (!Array.isArray(contactos)) return [];
  return contactos
    .map(c => ({
      nombre: (c?.nombre || '').toString().trim(),
      puesto: (c?.puesto || '').toString().trim(),
      telefono: (c?.telefono || '').toString().trim(),
      correo: (c?.correo || '').toString().trim(),
    }))
    // Quita filas totalmente vacías
    .filter(c => c.nombre || c.puesto || c.telefono || c.correo);
}

function limpiarCatalogo(catalogoPDF) {
  if (!catalogoPDF || typeof catalogoPDF !== 'object') return undefined;
  // Si viene vacío, no lo guardes
  if (!catalogoPDF.data && !catalogoPDF.fileName) return undefined;
  return {
    fileName: (catalogoPDF.fileName || '').toString(),
    data: (catalogoPDF.data || '').toString(),
    mime: (catalogoPDF.mime || 'application/pdf').toString(),
    size: Number(catalogoPDF.size || 0),
    uploadedAt: catalogoPDF.uploadedAt ? new Date(catalogoPDF.uploadedAt) : new Date(),
  };
}

// Campos que SÍ se pueden guardar / actualizar. Todo lo demás se ignora.
const CAMPOS_PERMITIDOS = [
  'nombreProveedor', 'nombre', 'tipoProveedor', 'marcas',
  'contacto', 'telefono', 'correo', 'ciudad',
  'ubicacion', 'direccion', 'estatus', 'activo',
  'tiempoCredito', 'montoCredito', 'montoEnvio', 'incoterm',
  'contactos', 'catalogoURL', 'catalogoPDF'
];

function construirUpdate(body) {
  const update = {};
  for (const k of CAMPOS_PERMITIDOS) {
    if (body[k] === undefined) continue;
    update[k] = body[k];
  }

  if (update.nombreProveedor) {
    update.nombreProveedor = update.nombreProveedor.toString().trim();
    update.nombre = update.nombreProveedor;
  }
  if (update.nombre && !update.nombreProveedor) {
    update.nombreProveedor = update.nombre.toString().trim();
  }
  if (update.tipoProveedor) {
    update.tipoProveedor = update.tipoProveedor.toString().toLowerCase().trim();
  }
  if (update.marcas && !Array.isArray(update.marcas)) {
    update.marcas = [];
  }
  if (update.contactos !== undefined) {
    update.contactos = limpiarContactos(update.contactos);
  }
  if (update.catalogoPDF !== undefined) {
    const limpio = limpiarCatalogo(update.catalogoPDF);
    // Si viene null / vacío, es borrar el catálogo
    if (update.catalogoPDF === null || limpio === undefined) {
      update.catalogoPDF = undefined;
      // Para borrarlo en Mongo, lo marcamos para $unset abajo
      update._borrarCatalogo = true;
    } else {
      update.catalogoPDF = limpio;
    }
  }
  if (update.catalogoURL !== undefined) {
    update.catalogoURL = update.catalogoURL.toString().trim();
  }
  return update;
}

export default async function handler(req, res){
  await connectDB();

  if (req.method === 'GET'){
    const { tipo } = req.query;
    const filter = {};
    if (tipo && tipo !== 'todos') filter.tipoProveedor = tipo;
    const proveedores = await Proveedor.find(filter).sort({ createdAt: -1 });
    return res.status(200).json(proveedores);
  }

  if (req.method === 'POST'){
    try{
      const body = req.body || {};
      const nombreFinal = (body.nombreProveedor || body.nombre || '').toString().trim();
      if(!nombreFinal) return res.status(400).json({ error: 'nombreProveedor requerido' });

      const update = construirUpdate(body);
      const nuevo = await Proveedor.create({
        ...update,
        nombreProveedor: nombreFinal,
        nombre: nombreFinal,
        tipoProveedor: (body.tipoProveedor || 'general').toString().toLowerCase().trim(),
        marcas: Array.isArray(body.marcas) ? body.marcas : [],
        estatus: body.estatus || 'Activo',
      });
      return res.status(201).json(nuevo);
    }catch(e){ return res.status(500).json({ error: e.message }); }
  }

  if (req.method === 'PUT'){
    try{
      const { id } = req.query;
      if(!id) return res.status(400).json({ error: 'Falta id' });

      const update = construirUpdate(req.body || {});
      delete update._borrarCatalogo;

      // Si hay que borrar catálogo, lo hacemos con $unset
      const borrarCatalogo = (req.body || {}).catalogoPDF === null;

      let updated;
      if (borrarCatalogo) {
        updated = await Proveedor.findByIdAndUpdate(
          id,
          { $set: update, $unset: { catalogoPDF: "" } },
          { new: true }
        );
      } else {
        updated = await Proveedor.findByIdAndUpdate(id, update, { new: true });
      }
      return res.status(200).json(updated);
    }catch(e){ return res.status(500).json({ error: e.message }); }
  }

  if (req.method === 'DELETE'){
    try{
      const { id } = req.query;
      if(!id) return res.status(400).json({ error: 'Falta id' });
      await Proveedor.findByIdAndDelete(id);
      return res.status(200).json({ ok: true });
    }catch(e){ return res.status(500).json({ error: e.message }); }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}