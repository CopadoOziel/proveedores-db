import clientPromise from './_db.js';
export default async function handler(req,res){
  try{
    const client = await clientPromise;
    const db = client.db('proveedoresDB');
    const col = db.collection('marcas');
    if(req.method==='GET'){ const list = await col.find({}).sort({nombreMarca:1,nombre:1}).toArray(); return res.status(200).json(list); }
    if(req.method==='POST'){ const d = req.body||{}; delete d._id; const r = await col.insertOne(d); return res.status(200).json({ok:true,_id:r.insertedId}); }
    if(req.method==='PUT'){ const {_id,...rest}=req.body||{}; const {ObjectId}=await import('mongodb'); await col.updateOne({_id:new ObjectId(_id)},{$set:rest}); return res.status(200).json({ok:true}); }
    if(req.method==='DELETE'){ const {ObjectId}=await import('mongodb'); await col.deleteOne({_id:new ObjectId(req.query.id)}); return res.status(200).json({ok:true}); }
    return res.status(405).json({ok:false});
  }catch(e){ return res.status(500).json({ok:false,error:e.message}); }
}