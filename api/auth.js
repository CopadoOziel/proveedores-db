import clientPromise from './_db.js';
export default async function handler(req, res){
  if(req.method !== 'POST') return res.status(405).json({ ok:false });
  const { password } = req.body || {};
  const client = await clientPromise;
  const db = client.db('proveedoresDB');
  const found = await db.collection('config').findOne({ password });
  if(found) return res.status(200).json({ ok:true });
  return res.status(401).json({ ok:false });
}