import clientPromise from './_db.js';
export default async function handler(req, res){
  if(req.method!=='POST') return res.status(405).json({ error:'Method not allowed' });
  try{
    const body = typeof req.body==='string' ? JSON.parse(req.body) : req.body;
    const client = await clientPromise;
    const db = client.db('proveedoresDB');
    const cfg = await db.collection('config').findOne({});
    const correct = cfg?.password || cfg?.contrasena || '';
    if(body.password && correct && body.password===correct){
      return res.status(200).json({ ok:true });
    }
    return res.status(401).json({ ok:false });
  }catch(e){
    return res.status(500).json({ error:String(e.message||e) });
  }
}