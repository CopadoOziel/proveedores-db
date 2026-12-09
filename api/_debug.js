import { getDb } from './_db.js';

export default async function handler(req, res) {
  try {
    const db = await getDb();
    const collections = await db.listCollections().toArray();
    const counts = {};
    for (const c of collections) {
      counts[c.name] = await db.collection(c.name).countDocuments();
    }
    return res.status(200).json({
      ok: true,
      db: 'proveedoresDB',
      collections: collections.map(c => c.name),
      counts,
      hasMONGODB_URI: !!process.env.MONGODB_URI
    });
  } catch (e) {
    return res.status(500).json({ ok: false, error: String(e.message), stack: String(e.stack).slice(0, 1000) });
  }
}