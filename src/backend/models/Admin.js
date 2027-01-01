// Admin Model - MongoDB Atlas with local JSON fallback and scrypt password hashing
import fs from "fs";
import path from "path";
import crypto from "node:crypto";
import { getMongoDb, isMongoConfigured } from "@/backend/lib/mongodb";

const ADMIN_FILE = path.join(process.cwd(), "data", "admins.json");

const DEFAULT_ADMINS = [
  {
    id: 1,
    name: "Admin",
    email: "admin@royaletreasure.com",
    password: "admin@123",
  },
];

export function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(plainPassword), salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(plainPassword, storedPassword) {
  if (!plainPassword || !storedPassword) return false;
  const stored = String(storedPassword);

  if (stored.startsWith("scrypt:")) {
    const parts = stored.split(":");
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    const actual = crypto.scryptSync(String(plainPassword), salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (actual.length !== expected.length) return false;
    return crypto.timingSafeEqual(actual, expected);
  }

  return stored === String(plainPassword);
}

function sanitizeAdmin(admin) {
  if (!admin) return null;
  const { password: _password, _id, ...safe } = admin;
  return safe;
}

function ensureDataDir() {
  const dir = path.dirname(ADMIN_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadLocalAdmins() {
  try {
    if (fs.existsSync(ADMIN_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(ADMIN_FILE, "utf8"));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn("Could not read admins.json:", err.message);
  }

  try {
    ensureDataDir();
    fs.writeFileSync(ADMIN_FILE, JSON.stringify(DEFAULT_ADMINS, null, 2));
  } catch {
    // Read-only filesystem (e.g. Vercel) — use defaults
  }
  return DEFAULT_ADMINS;
}

function saveLocalAdmins(admins) {
  ensureDataDir();
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(admins, null, 2));
}

async function getAdminsCollection() {
  const db = await getMongoDb();
  const col = db.collection("admins");

  const count = await col.estimatedDocumentCount();
  if (count === 0) {
    const seed = loadLocalAdmins();
    if (seed.length > 0) {
      await col.insertMany(seed.map((a) => ({ ...a }))).catch(() => {});
    }
  }

  return col;
}

export const AdminModel = {
  sanitize: sanitizeAdmin,
  verifyPassword,

  findByEmail: async (email) => {
    const normalized = String(email || "").trim().toLowerCase();
    if (!normalized) return null;

    if (isMongoConfigured()) {
      const col = await getAdminsCollection();
      const exact = await col.findOne(
        { email: normalized },
        { projection: { _id: 0 } }
      );
      if (exact) return exact;

      const all = await col.find({}, { projection: { _id: 0 } }).toArray();
      return all.find((a) => String(a.email || "").trim().toLowerCase() === normalized) || null;
    }

    const admins = loadLocalAdmins();
    return admins.find((admin) => String(admin.email || "").trim().toLowerCase() === normalized) || null;
  },

  findById: async (id) => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) return null;

    if (isMongoConfigured()) {
      const col = await getAdminsCollection();
      return col.findOne({ id: numericId }, { projection: { _id: 0 } });
    }
    const admins = loadLocalAdmins();
    return admins.find((admin) => Number(admin.id) === numericId) || null;
  },

  getAll: async () => {
    if (isMongoConfigured()) {
      const col = await getAdminsCollection();
      const docs = await col.find({}, { projection: { _id: 0 } }).sort({ id: 1 }).toArray();
      return docs.map(sanitizeAdmin);
    }
    return loadLocalAdmins().map(sanitizeAdmin);
  },

  create: async ({ name, email, password }) => {
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanName = String(name || "").trim();
    const hashedPassword = hashPassword(password);
    const now = new Date().toISOString();

    if (isMongoConfigured()) {
      const col = await getAdminsCollection();
      const existing = await AdminModel.findByEmail(cleanEmail);
      if (existing) {
        return { error: "An admin with this email already exists", status: 409 };
      }

      const latest = await col
        .find({}, { projection: { id: 1, _id: 0 } })
        .sort({ id: -1 })
        .limit(1)
        .toArray();
      const nextId = latest.length > 0 ? Number(latest[0].id) + 1 : 1;
      const doc = {
        id: nextId,
        name: cleanName,
        email: cleanEmail,
        password: hashedPassword,
        role: "admin",
        createdAt: now,
        updatedAt: now,
      };
      await col.insertOne({ ...doc });
      return sanitizeAdmin(doc);
    }

    const admins = loadLocalAdmins();
    if (admins.some((a) => String(a.email || "").trim().toLowerCase() === cleanEmail)) {
      return { error: "An admin with this email already exists", status: 409 };
    }

    const newAdmin = {
      id: admins.length > 0 ? Math.max(...admins.map((a) => Number(a.id) || 0)) + 1 : 1,
      name: cleanName,
      email: cleanEmail,
      password: hashedPassword,
      role: "admin",
      createdAt: now,
      updatedAt: now,
    };
    admins.push(newAdmin);
    saveLocalAdmins(admins);
    return sanitizeAdmin(newAdmin);
  },

  update: async (id, updateData) => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) return null;

    const cleanName =
      updateData.name !== undefined ? String(updateData.name).trim() : undefined;
    const cleanEmail =
      updateData.email !== undefined
        ? String(updateData.email).trim().toLowerCase()
        : undefined;
    const newPassword =
      updateData.password && String(updateData.password).trim() !== ""
        ? hashPassword(updateData.password)
        : undefined;
    const now = new Date().toISOString();

    if (isMongoConfigured()) {
      const col = await getAdminsCollection();
      const existing = await col.findOne(
        { id: numericId },
        { projection: { _id: 0 } }
      );
      if (!existing) return null;

      if (cleanEmail && cleanEmail !== String(existing.email).toLowerCase()) {
        const duplicate = await AdminModel.findByEmail(cleanEmail);
        if (duplicate && Number(duplicate.id) !== numericId) {
          return { error: "Another admin already uses this email", status: 409 };
        }
      }

      const updated = {
        ...existing,
        ...(cleanName !== undefined ? { name: cleanName } : {}),
        ...(cleanEmail !== undefined ? { email: cleanEmail } : {}),
        ...(newPassword !== undefined ? { password: newPassword } : {}),
        id: numericId,
        updatedAt: now,
      };
      await col.replaceOne({ id: numericId }, updated);
      return sanitizeAdmin(updated);
    }

    const admins = loadLocalAdmins();
    const index = admins.findIndex((admin) => Number(admin.id) === numericId);
    if (index === -1) return null;

    if (
      cleanEmail &&
      admins.some(
        (a) =>
          Number(a.id) !== numericId &&
          String(a.email || "").trim().toLowerCase() === cleanEmail
      )
    ) {
      return { error: "Another admin already uses this email", status: 409 };
    }

    admins[index] = {
      ...admins[index],
      ...(cleanName !== undefined ? { name: cleanName } : {}),
      ...(cleanEmail !== undefined ? { email: cleanEmail } : {}),
      ...(newPassword !== undefined ? { password: newPassword } : {}),
      updatedAt: now,
    };
    saveLocalAdmins(admins);
    return sanitizeAdmin(admins[index]);
  },

  delete: async (id) => {
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) return false;

    if (isMongoConfigured()) {
      const col = await getAdminsCollection();
      const res = await col.deleteOne({ id: numericId });
      return res.deletedCount > 0;
    }

    const admins = loadLocalAdmins();
    const filtered = admins.filter((admin) => Number(admin.id) !== numericId);
    if (filtered.length === admins.length) return false;
    saveLocalAdmins(filtered);
    return true;
  },
};
