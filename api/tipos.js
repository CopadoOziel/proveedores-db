import { getDb } from './_db.js';

export default async function handler(req, res) {
  try {
    const db = await getDb();
    const col = db.collection('tiposProveedor');
    const url = new URL(req.url, 'http://localhost');
    const id = url.searchParams.get('id');

    if (req.method === 'GET') {
      const tipos = await col.find({}).toArray();
      return res.status(200).json(tipos);
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const doc = { nombre: (body.nombre || '').toLowerCase().trim(), descripcion: body.descripcion || '', color: body.color || 'general', createdAt: new Date() };
      if (!doc.nombre) return res.status(400).json({ error: 'nombre obligatorio' });
      const r = await col.insertOne(doc);
      return res.status(201).json({ _id: r.insertedId, ...doc });
    }

    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const { ObjectId } = await import('mongodb');
      let filter = {};
      try { filter = { _id: new ObjectId(id) }; } catch { filter = { nombre: id }; }
      await col.updateOne(filter, { $set: { nombre: (body.nombre || '').toLowerCase().trim(), descripcion: body.descripcion || '', color: body.color || 'general' } });
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      const { ObjectId } = await import('mongodb');
      let filter = {};
      try { filter = { _id: new ObjectId(id) }; } catch { filter = { nombre: id }; }
      await col.deleteOne(filter);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
}