import clientPromise from './_db.js';
import { ObjectId } from 'mongodb';
export default async function handler(req, res){
  try{
    const client = await clientPromise;
    const db = client.db('proveedoresDB');
    const col = db.collection('marcas');
    if(req.method==='GET'){
      const data = await col.find({}).sort({ nombreMarca:1, nombre:1 }).toArray();
      return res.status(200).json({ data });
    }
    if(req.method==='POST'){
      const body = typeof req.body==='string' ? JSON.parse(req.body) : req.body;
      const r = await col.insertOne({ ...body, createdAt:new Date() });
      return res.status(200).json({ ok:true, _id:r.insertedId });
    }
    if(req.method==='PUT'){
      const body = typeof req.body==='string' ? JSON.parse(req.body) : req.body;
      const { _id, ...rest } = body;
      await col.updateOne({ _id:new ObjectId(_id) }, { $set:rest });
      return res.status(200).json({ ok:true });
    }
    if(req.method==='DELETE'){
      await col.deleteOne({ _id:new ObjectId(req.query.id) });
      return res.status(200).json({ ok:true });
    }
    return res.status(405).json({ error:'Method not allowed' });
  }catch(e){
    return res.status(500).json({ error:String(e.message||e) });
  }
}