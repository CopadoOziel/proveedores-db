// api/tipos.js
import { getDb } from './_db.js';

export default async function handler(req, res) {
  try {
    const db = await getDb();
    const col = db.collection('tipos');

    if (req.method === 'GET') {
      const tipos = await col.find({}).sort({ nombre: 1 }).toArray();
      return res.status(200).json(tipos);
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const doc = {
        nombre: body.nombre,
        color: body.color || 'gray',
        descripcion: body.descripcion || '',
        createdAt: new Date()
      };
      const r = await col.insertOne(doc);
      return res.status(200).json({ ok: true, _id: r.insertedId });
    }

    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const { _id, ...rest } = body;
      const { ObjectId } = await import('mongodb');
      await col.updateOne({ _id: new ObjectId(_id) }, { $set: rest });
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      const { ObjectId } = await import('mongodb');
      await col.deleteOne({ _id: new ObjectId(req.query.id) });
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Método no permitido' });
  } catch (e) {
    console.error('TIPOS ERROR:', e);
    return res.status(500).json({ error: 'A server error has occurred', detail: String(e.message) });
  }
}