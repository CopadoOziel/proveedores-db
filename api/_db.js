import { MongoClient } from 'mongodb';
const uri = process.env.MONGODB_URI;
if(!uri) throw new Error('Falta MONGODB_URI en Vercel');
if(!global._mongoClientPromise){
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000 });
  global._mongoClientPromise = client.connect();
}
export default global._mongoClientPromise;