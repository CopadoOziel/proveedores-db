import { getDb } from './_db.js';
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  try {
    const db = await getDb();
    if (req.method === 'GET') {
      const list = await db.collection('proveedores').find({}).sort({ nombreProveedor: 1 }).toArray();
      const clean = list.map(p => {
        if (p.catalogoPDF && p.catalogoPDF.data) return { ...p, catalogoPDF: { fileName: p.catalogoPDF.fileName, size: p.catalogoPDF.size, uploadedAt: p.catalogoPDF.uploadedAt, hasFile: true } };
        return p;
      });
      return res.status(200).json(clean);
    }
    if (req.method === 'POST') {
      const { nombreProveedor, nombre, tipoProveedor, marcas, contacto, telefono, correo, ciudad, ubicacion, direccion, estatus, tiempoCredito, montoCredito, montoEnvio, incoterm, contactos, catalogoURL, catalogoPDF } = req.body || {};
      const name = (nombreProveedor || nombre || '').trim();
      if (!name) return res.status(400).json({ error: 'nombre obligatorio' });
      const contactosClean = Array.isArray(contactos) ? contactos.filter(c => c.nombre && c.nombre.trim()).map(c => ({ nombre: (c.nombre||'').trim(), puesto: (c.puesto||'').trim(), telefono: (c.telefono||'').trim(), correo: (c.correo||'').trim() })) : [];
      if (!contactosClean.length && (contacto||'').trim()) contactosClean.push({ nombre: (contacto||'').trim(), puesto: '', telefono: (telefono||'').trim(), correo: (correo||'').trim() });
      let catalogoObj = null;
      if (catalogoPDF && catalogoPDF.data) {
        if (catalogoPDF.data.length > 7*1024*1024) return res.status(400).json({ error: 'PDF muy grande, max 5MB' });
        catalogoObj = { fileName: catalogoPDF.fileName || 'catalogo.pdf', data: catalogoPDF.data, mime: catalogoPDF.mime || 'application/pdf', size: catalogoPDF.size || 0, uploadedAt: new Date() };
      }
      const doc = { nombreProveedor: name, tipoProveedor: tipoProveedor || 'general', marcas: Array.isArray(marcas) ? marcas : [], contacto: (contacto||'').trim(), telefono: (telefono||'').trim(), correo: (correo||'').trim(), ciudad: (ciudad||'').trim(), ubicacion: (ubicacion||direccion||'').trim(), direccion: (direccion||ubicacion||'').trim(), tiempoCredito: (tiempoCredito||'').trim(), montoCredito: (montoCredito||'').trim(), montoEnvio: (montoEnvio||'').trim(), incoterm: (incoterm||'').trim(), contactos: contactosClean, catalogoURL: (catalogoURL||'').trim(), catalogoPDF: catalogoObj, estatus: estatus || 'Activo', createdAt: new Date() };
      const r = await db.collection('proveedores').insertOne(doc);
      return res.status(201).json({ ...doc, _id: r.insertedId });
    }
    return res.status(405).json({ error: 'metodo no permitido' });
  } catch (e) { return res.status(500).json({ error: e.message }); }
}
