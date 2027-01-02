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
      db.collection("blogs").createIndex({ id: 1 }, { unique: true }),
      db.collection("blogs").createIndex({ slug: 1 }, { unique: true }),
    ]);
    globalForMongo._rtMongoIndexesReady = true;
  } catch (err) {
    console.warn("MongoDB index creation warning:", err.message);
  }
}

export function isMongoConnectionError(err) {
  const name = err?.name || "";
  const msg = err?.message || "";
  const code = err?.code || "";
  return (
    name.includes("MongoServerSelectionError") ||
    name.includes("MongoNetworkError") ||
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND" ||
    code === "ETIMEDOUT" ||
    code === "EAI_AGAIN" ||
    msg.includes("tlsv1 alert") ||
    msg.includes("querySrv") ||
    msg.includes("Server selection timed out")
  );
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
    globalForMongo._rtMongoIndexesReady = false;
    globalForMongo._rtMongoClientPromise = client.connect().catch((err) => {
      // Clear cached promise on failure so next request retries cleanly
      globalForMongo._rtMongoClientPromise = null;
      globalForMongo._rtMongoIndexesReady = false;
      throw err;
    });
  }

  try {
    const client = await globalForMongo._rtMongoClientPromise;
    const db = client.db(getDbName());
    await ensureIndexes(db);
    return db;
  } catch (err) {
    if (isMongoConnectionError(err)) {
      globalForMongo._rtMongoClientPromise = null;
      globalForMongo._rtMongoIndexesReady = false;
    }
    throw err;
  }
}
