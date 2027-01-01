import { MongoClient } from "mongodb";

const PLACEHOLDER_TOKENS = ["<username>", "<password>", "<cluster>", "your_", "_here"];

export function isMongoConfigured() {
  const uri = (process.env.MONGODB_URI || "").trim();
  if (!uri) return false;
  if (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) {
    return false;
  }
  return !PLACEHOLDER_TOKENS.some((token) => uri.includes(token));
}

function getDbName() {
  return (process.env.MONGODB_DB || "royal-treasure").trim() || "royal-treasure";
}

const globalForMongo = globalThis;

async function ensureIndexes(db) {
  if (globalForMongo._rtMongoIndexesReady) return;
  try {
    await Promise.all([
      db.collection("products").createIndex({ id: 1 }, { unique: true }),
      db.collection("products").createIndex({ slug: 1 }, { unique: true }),
      db.collection("admins").createIndex({ id: 1 }, { unique: true }),
      db.collection("admins").createIndex({ email: 1 }, { unique: true }),
    ]);
    globalForMongo._rtMongoIndexesReady = true;
  } catch (err) {
    console.warn("MongoDB index creation warning:", err.message);
  }
}

export async function getMongoDb() {
  if (!isMongoConfigured()) {
    throw new Error("MONGODB_URI is not configured");
  }

  const uri = process.env.MONGODB_URI.trim();

  if (
    !globalForMongo._rtMongoClientPromise ||
    globalForMongo._rtMongoUri !== uri
  ) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    globalForMongo._rtMongoUri = uri;
    globalForMongo._rtMongoClientPromise = client.connect();
  }

  const client = await globalForMongo._rtMongoClientPromise;
  const db = client.db(getDbName());
  await ensureIndexes(db);
  return db;
}
