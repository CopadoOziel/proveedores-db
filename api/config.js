import { getDb } from './_db.js';

export default async function handler(req, res) {
  try {
    const db = await getDb();
    const col = db.collection('config');
    if (req.method === 'GET') {
      const data = await col.find({}).toArray();
      return res.status(200).json(data);
    }
    return res.status(405).json({ error: 'Metodo no permitido' });
  } catch (e) {
    return res.status(500).json({ error: String(e.message) });
  }
}