import clientPromise from './_db.js';
export default async function handler(req,res){
  try{
    const client = await clientPromise;
    const db = client.db('proveedoresDB');
    const col = db.collection('proveedores');
    if(req.method==='GET'){
      const { q, tipo } = req.query || {};
      let filter = {};
      if(tipo && tipo!=='todos') filter.tipo = tipo;
      if(q){
        const rx = new RegExp(q,'i');
        filter.$or = [{nombreProveedor:rx},{nombre:rx},{correo:rx},{email:rx},{contacto:rx},{ciudad:rx},{ubicacion:rx},{tipo:rx},{marcas:rx}];
      }
      const list = await col.find(filter).sort({nombreProveedor:1}).toArray();
      return res.status(200).json(list);
    }
    if(req.method==='POST'){
      const data = req.body || {};
      delete data._id;
      const r = await col.insertOne(data);
      return res.status(200).json({ok:true,_id:r.insertedId});
    }
    if(req.method==='PUT'){
      const { _id, ...rest } = req.body || {};
      const { ObjectId } = await import('mongodb');
      await col.updateOne({_id:new ObjectId(_id)},{$set:rest});
      return res.status(200).json({ok:true});
    }
    if(req.method==='DELETE'){
      const { ObjectId } = await import('mongodb');
      await col.deleteOne({_id:new ObjectId(req.query.id)});
      return res.status(200).json({ok:true});
    }
    return res.status(405).json({ok:false});
  }catch(e){ return res.status(500).json({ok:false,error:e.message}); }
}