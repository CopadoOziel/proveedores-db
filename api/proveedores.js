import { ObjectId } from '【entity-mongodb¦canonical_name=mongodb】';
import { getDb } from './_db.js';

export default async function handler(req, res) {
  try {
    const db = await getDb();
    const col = db.collection('proveedores');

    if (req.method === 'GET') {
      const q = (req.query.q || '').trim();
      const tipo = (req.query.tipo || '').trim();
      const filter = {};
      if (tipo && tipo !== 'todos') filter.tipo = tipo;
      if (q) {
        filter.$or = [
          { nombreProveedor: { $regex: q, $options: 'i' } },
          { nombre: { $regex: q, $options: 'i' } },
          { correo: { $regex: q, $options: 'i' } },
          { email: { $regex: q, $options: 'i' } },
          { contacto: { $regex: q, $options: 'i' } },
          { ciudad: { $regex: q, $options: 'i' } },
          { ubicacion: { $regex: q, $options: 'i' } },
          { marcas: { $regex: q, $options: 'i' } }
        ];
      }
      const data = await col.find(filter).sort({ nombreProveedor: 1 }).toArray();
      return res.status(200).json(data);
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const r = await col.insertOne({ ...body, createdAt: new Date() });
      return res.status(200).json({ ok: true, _id: r.insertedId });
    }

    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      const { _id, ...rest } = body;
      await col.updateOne({ _id: new ObjectId(_id) }, { $set: rest });
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'DELETE') {
      await col.deleteOne({ _id: new ObjectId(req.query.id) });
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Metodo no permitido' });
  } catch (e) {
    console.error('PROVEEDORES ERROR:', e);
    return res.status(500).json({ error: 'A server error has occurred', detail: String(e.message) });
  }
}