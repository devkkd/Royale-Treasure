// Admin Model - Database layer
import fs from "fs";
import path from "path";

const ADMIN_FILE = path.join(process.cwd(), "data", "admins.json");

// Ensure data directory exists
function ensureDataDir() {
  const dir = path.dirname(ADMIN_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Load admins from file
function loadAdmins() {
  ensureDataDir();
  if (!fs.existsSync(ADMIN_FILE)) {
    // Create default admin
    const defaultAdmins = [
      {
        id: 1,
        name: "Admin",
        email: "admin@royaletreasure.com",
        password: "admin@123", // In production, this should be hashed
      },
    ];
    fs.writeFileSync(ADMIN_FILE, JSON.stringify(defaultAdmins, null, 2));
    return defaultAdmins;
  }
  return JSON.parse(fs.readFileSync(ADMIN_FILE, "utf8"));
}

// Save admins to file
function saveAdmins(admins) {
  ensureDataDir();
  fs.writeFileSync(ADMIN_FILE, JSON.stringify(admins, null, 2));
}

export const AdminModel = {
  // Find admin by email
  findByEmail: (email) => {
    const admins = loadAdmins();
    return admins.find((admin) => admin.email === email);
  },

  // Find admin by id
  findById: (id) => {
    const admins = loadAdmins();
    return admins.find((admin) => admin.id === id);
  },

  // Get all admins
  getAll: () => {
    return loadAdmins();
  },

  // Create new admin
  create: (adminData) => {
    const admins = loadAdmins();
    const newAdmin = {
      id: admins.length > 0 ? Math.max(...admins.map((a) => a.id)) + 1 : 1,
      ...adminData,
    };
    admins.push(newAdmin);
    saveAdmins(admins);
    return newAdmin;
  },

  // Update admin
  update: (id, updateData) => {
    const admins = loadAdmins();
    const index = admins.findIndex((admin) => admin.id === id);
    if (index === -1) return null;

    admins[index] = { ...admins[index], ...updateData };
    saveAdmins(admins);
    return admins[index];
  },

  // Delete admin
  delete: (id) => {
    const admins = loadAdmins();
    const filtered = admins.filter((admin) => admin.id !== id);
    saveAdmins(filtered);
    return true;
  },
};
