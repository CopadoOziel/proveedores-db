// api/_db.js - conexión cacheada para Vercel Serverless
import { MongoClient } from '【entity-mongodb¦canonical_name=MongoDB】';

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error('Falta MONGODB_URI en Variables de Entorno de Vercel');
}

let cachedClient = global._mongoClient;
let cachedDb = global._mongoDb;

export async function getDb() {
  if (cachedDb) return cachedDb;

  if (!cachedClient) {
    cachedClient = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    global._mongoClient = cachedClient;
  }

  await cachedClient.connect();
  cachedDb = cachedClient.db('proveedoresDB');
  global._mongoDb = cachedDb;
  return cachedDb;
}