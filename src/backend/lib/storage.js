import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { Binary, ObjectId } from "mongodb";
import { getMongoDb, isMongoConfigured } from "@/backend/lib/mongodb";

export class StorageConfigError extends Error {
  constructor(message, status = 503) {
    super(message);
    this.name = "StorageConfigError";
    this.status = status;
  }
}

const isPlaceholder = (val = "") => {
  const s = String(val).trim();
  return !s || s.startsWith("your_") || s.includes("_here");
};

export function isVercelEnv() {
  return process.env.VERCEL === "1" || process.env.VERCEL === "true";
}

export function isBlobConfigured() {
  return !isPlaceholder(process.env.BLOB_READ_WRITE_TOKEN);
}

export function isR2Configured() {
  return (
    !isPlaceholder(process.env.CLOUDFLARE_R2_BUCKET_NAME) &&
    !isPlaceholder(process.env.CLOUDFLARE_R2_ACCESS_KEY_ID) &&
    !isPlaceholder(process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY) &&
    !isPlaceholder(process.env.CLOUDFLARE_R2_ENDPOINT) &&
    !isPlaceholder(process.env.CLOUDFLARE_R2_PUBLIC_URL)
  );
}

export function isCloudflareImagesConfigured() {
  return (
    !isPlaceholder(process.env.CLOUDFLARE_ACCOUNT_ID) &&
    !isPlaceholder(process.env.CLOUDFLARE_API_TOKEN) &&
    !isPlaceholder(process.env.CLOUDFLARE_ACCOUNT_HASH)
  );
}

function hmac(key, data) {
  return crypto.createHmac("sha256", key).update(data).digest();
}

function sha256Hex(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

async function r2Request(method, key, body = "", contentType = "application/octet-stream") {
  const endpoint = new URL(process.env.CLOUDFLARE_R2_ENDPOINT.trim());
  const bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME.trim();
  const accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID.trim();
  const secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY.trim();

  const cleanKey = key.replace(/^\/+/, "");
  const encodedKey = cleanKey.split("/").map(encodeURIComponent).join("/");
  const canonicalUri = `/${bucket}/${encodedKey}`;
  const url = `${endpoint.origin}${canonicalUri}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const region = "auto";
  const service = "s3";

  const payloadBuf = Buffer.isBuffer(body) ? body : Buffer.from(body, "utf8");
  const payloadHash = sha256Hex(payloadBuf);

  const headers = {
    host: endpoint.host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
  };
  if (method === "PUT" && contentType) {
    headers["content-type"] = contentType;
  }

  const sortedKeys = Object.keys(headers).sort();
  const canonicalHeaders = sortedKeys.map((k) => `${k}:${headers[k]}\n`).join("");
  const signedHeaders = sortedKeys.join(";");

  const canonicalRequest = [
    method,
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, "aws4_request");
  const signature = crypto.createHmac("sha256", kSigning).update(stringToSign).digest("hex");

  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return fetch(url, {
    method,
    headers: {
      ...headers,
      Authorization: authorization,
    },
    body: method === "PUT" ? payloadBuf : undefined,
    cache: "no-store",
  });
}

async function blobPut(pathname, body, contentType, { randomSuffix = false, allowOverwrite = true } = {}) {
  const token = process.env.BLOB_READ_WRITE_TOKEN.trim();
  const url = `https://blob.vercel-storage.com/?pathname=${encodeURIComponent(pathname)}`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "x-api-version": "10",
      "x-add-random-suffix": randomSuffix ? "1" : "0",
      "x-allow-overwrite": allowOverwrite ? "1" : "0",
      "x-content-type": contentType,
      "content-type": contentType,
    },
    body,
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Vercel Blob PUT failed (${res.status}): ${errText}`);
  }

  return res.json();
}

async function blobReadJson(pathname) {
  const token = process.env.BLOB_READ_WRITE_TOKEN.trim();
  const listRes = await fetch(
    `https://blob.vercel-storage.com/?prefix=${encodeURIComponent(pathname)}&limit=10`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "x-api-version": "10",
      },
      cache: "no-store",
    }
  );

  if (!listRes.ok) {
    const errText = await listRes.text().catch(() => "");
    throw new Error(`Vercel Blob list failed (${listRes.status}): ${errText}`);
  }

  const data = await listRes.json();
  const exact = (data.blobs || [])
    .filter((b) => b.pathname === pathname)
    .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt))[0];

  if (!exact) return null;

  const fileRes = await fetch(exact.url, { cache: "no-store" });
  if (!fileRes.ok) return null;
  return fileRes.json();
}

const LOCAL_PRODUCTS_FILE = path.join(process.cwd(), "data", "products.json");
const LOCAL_BLOGS_FILE = path.join(process.cwd(), "data", "blogs.json");

async function readLocalJsonArray(filePath) {
  try {
    const raw = (await fs.readFile(filePath, "utf8")).trim();
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalJsonArray(filePath, items) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(items, null, 2));
}

async function readJsonStore(blobKey, localFilePath) {
  if (isBlobConfigured()) {
    try {
      const remote = await blobReadJson(blobKey);
      if (Array.isArray(remote)) return remote;
      const seed = await readLocalJsonArray(localFilePath);
      if (seed.length > 0) {
        await blobPut(blobKey, JSON.stringify(seed, null, 2), "application/json", {
          randomSuffix: false,
          allowOverwrite: true,
        }).catch((err) => console.warn("Blob seed warning:", err.message));
      }
      return seed;
    } catch (err) {
      console.error("Vercel Blob read error, falling back to bundled JSON:", err.message);
    }
  }

  if (isR2Configured()) {
    try {
      const res = await r2Request("GET", blobKey);
      if (res.ok) {
        const parsed = await res.json();
        if (Array.isArray(parsed)) return parsed;
      } else if (res.status === 404) {
        const seed = await readLocalJsonArray(localFilePath);
        if (seed.length > 0) {
          await r2Request("PUT", blobKey, JSON.stringify(seed, null, 2), "application/json").catch(() => {});
        }
        return seed;
      }
    } catch (err) {
      console.error("R2 read error, falling back to bundled JSON:", err.message);
    }
  }

  return readLocalJsonArray(localFilePath);
}

async function writeJsonStore(blobKey, localFilePath, items, resourceLabel = "records") {
  const remoteErrors = [];

  if (isBlobConfigured()) {
    try {
      await blobPut(blobKey, JSON.stringify(items, null, 2), "application/json", {
        randomSuffix: false,
        allowOverwrite: true,
      });
      await writeLocalJsonArray(localFilePath, items).catch(() => {});
      return;
    } catch (err) {
      remoteErrors.push(`Vercel Blob: ${err.message}`);
    }
  }

  if (isR2Configured()) {
    try {
      const res = await r2Request("PUT", blobKey, JSON.stringify(items, null, 2), "application/json");
      if (res.ok) {
        await writeLocalJsonArray(localFilePath, items).catch(() => {});
        return;
      }
      const errText = await res.text().catch(() => "");
      remoteErrors.push(`Cloudflare R2 (${res.status}): ${errText.slice(0, 120)}`);
    } catch (err) {
      remoteErrors.push(`Cloudflare R2: ${err.message}`);
    }
  }

  try {
    await writeLocalJsonArray(localFilePath, items);
    return;
  } catch (err) {
    if (err.code === "EROFS" || err.code === "EACCES" || isVercelEnv()) {
      const detail = remoteErrors.length > 0 ? ` (${remoteErrors.join("; ")})` : "";
      throw new StorageConfigError(
        `Vercel filesystem is read-only. Configure MONGODB_URI (MongoDB Atlas) or Vercel Blob / Cloudflare R2 in Vercel Environment Variables to save ${resourceLabel}${detail}.`,
        503
      );
    }
    throw err;
  }
}

export async function readLocalProductsFile() {
  return readLocalJsonArray(LOCAL_PRODUCTS_FILE);
}

export async function readProductsStore() {
  return readJsonStore("data/products.json", LOCAL_PRODUCTS_FILE);
}

export async function writeProductsStore(products) {
  return writeJsonStore("data/products.json", LOCAL_PRODUCTS_FILE, products, "products");
}

export async function readLocalBlogsFile() {
  return readLocalJsonArray(LOCAL_BLOGS_FILE);
}

export async function readBlogsStore() {
  return readJsonStore("data/blogs.json", LOCAL_BLOGS_FILE);
}

export async function writeBlogsStore(blogs) {
  return writeJsonStore("data/blogs.json", LOCAL_BLOGS_FILE, blogs, "blogs");
}

export async function saveMongoImage({ buffer, filename, contentType }) {
  const db = await getMongoDb();
  const result = await db.collection("uploads").insertOne({
    filename,
    contentType,
    data: new Binary(buffer),
    size: buffer.byteLength,
    createdAt: new Date(),
  });
  return {
    url: `/api/images/${result.insertedId.toString()}`,
    storage: "mongodb",
  };
}

export async function getMongoImage(id) {
  if (!ObjectId.isValid(id)) return null;
  const db = await getMongoDb();
  const doc = await db.collection("uploads").findOne({ _id: new ObjectId(id) });
  if (!doc) return null;

  const raw = doc.data;
  const buffer = Buffer.isBuffer(raw)
    ? raw
    : raw?.buffer
    ? Buffer.from(raw.buffer)
    : Buffer.from(raw);

  return {
    contentType: doc.contentType || "application/octet-stream",
    buffer,
  };
}

export async function uploadProductImage({ buffer, filename, contentType }) {
  const remoteErrors = [];
  const key = `uploads/products/${filename}`;

  if (isBlobConfigured()) {
    try {
      const result = await blobPut(key, buffer, contentType, {
        randomSuffix: false,
        allowOverwrite: true,
      });
      return { url: result.url, storage: "vercel-blob" };
    } catch (err) {
      remoteErrors.push(`Vercel Blob: ${err.message}`);
    }
  }

  if (isR2Configured()) {
    try {
      const res = await r2Request("PUT", key, buffer, contentType);
      if (res.ok) {
        const publicBase = process.env.CLOUDFLARE_R2_PUBLIC_URL.trim().replace(/\/+$/, "");
        return { url: `${publicBase}/${key}`, storage: "r2" };
      }
      const errText = await res.text().catch(() => "");
      remoteErrors.push(`Cloudflare R2 (${res.status}): ${errText.slice(0, 120)}`);
    } catch (err) {
      remoteErrors.push(`Cloudflare R2: ${err.message}`);
    }
  }

  if (isMongoConfigured()) {
    try {
      return await saveMongoImage({ buffer, filename, contentType });
    } catch (err) {
      remoteErrors.push(`MongoDB: ${err.message}`);
    }
  }

  try {
    const uploadDir = path.join(process.cwd(), "public", "uploads", "products");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, filename), buffer);
    return { url: `/uploads/products/${filename}`, storage: "local" };
  } catch (err) {
    if (err.code === "EROFS" || err.code === "EACCES" || isVercelEnv()) {
      const detail = remoteErrors.length > 0 ? ` (${remoteErrors.join("; ")})` : "";
      throw new StorageConfigError(
        `Upload failed because Vercel's filesystem is read-only. Configure MONGODB_URI, BLOB_READ_WRITE_TOKEN, or valid Cloudflare credentials in Vercel Environment Variables${detail}.`,
        503
      );
    }
    throw err;
  }
}
