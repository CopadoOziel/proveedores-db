import clientPromise from './_db.js';
import { ObjectId } from 'mongodb';
export default async function handler(req, res){
  try{
    const client = await clientPromise;
    const db = client.db('proveedoresDB');
    const col = db.collection('proveedores');
    if(req.method==='GET'){
      const { q, tipo } = req.query;
      let filter = {};
      if(tipo && tipo!=='todos') filter.tipo = tipo;
      if(q){
        const rx = new RegExp(q, 'i');
        filter.$or = [{ nombreProveedor:rx },{ nombre:rx },{ contacto:rx },{ correo:rx },{ email:rx },{ ciudad:rx },{ ubicacion:rx },{ tipo:rx },{ marcas:rx }];
      }
      const data = await col.find(filter).sort({ nombreProveedor:1 }).toArray();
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