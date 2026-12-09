import { MongoClient } from '【entity-mongodb¦canonical_name=MongoDB】';

const uri = process.env.MONGODB_URI;

let cachedClient = null;
let cachedDb = null;

export async function getDb() {
  if (cachedDb) return cachedDb;
  if (!uri) {
    throw new Error('Falta MONGODB_URI en Variables de Entorno de Vercel');
  }
  if (!cachedClient) {
    cachedClient = new MongoClient(uri);
    await cachedClient.connect();
  }
  cachedDb = cachedClient.db('proveedoresDB');
  return cachedDb;
}