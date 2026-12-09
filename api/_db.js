import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI;

let cachedClient = global._mongoClient;
let cachedDb = global._mongoDb;

export async function getDb() {
  if (cachedDb) return cachedDb;
  if (!cachedClient) {
    cachedClient = new MongoClient(uri);
    global._mongoClient = cachedClient;
  }
  await cachedClient.connect();
  cachedDb = cachedClient.db('proveedoresDB');
  global._mongoDb = cachedDb;
  return cachedDb;
}