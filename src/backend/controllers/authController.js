// Auth Controller - Business logic
import { AdminModel, verifyPassword } from "@/backend/models/Admin";
import { ProductModel } from "@/backend/models/Product";
import { isMongoConnectionError } from "@/backend/lib/mongodb";
import jwt from "jsonwebtoken";

const SECRET_KEY = process.env.JWT_SECRET || "your-secret-key-change-in-production";

export const authController = {
  // Login
  login: async (email, password) => {
    if (!email || !password) {
      return { error: "Email and password required", status: 400 };
    }

    const admin = await AdminModel.findByEmail(email);

    if (!admin) {
      return { error: "Admin not found", status: 401 };
    }

    if (!verifyPassword(password, admin.password)) {
      return { error: "Invalid password", status: 401 };
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name },
      SECRET_KEY,
      { expiresIn: "24h" }
    );

    return {
      token,
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
      },
    };
  },

  // Verify token
  verifyToken: async (token) => {
    let decoded;
    try {
      decoded = jwt.verify(token, SECRET_KEY);
    } catch {
      return { error: "Invalid token", status: 401 };
    }

    try {
      const admin = await AdminModel.findById(decoded.id);
      if (!admin) {
        return { error: "Admin not found", status: 401 };
      }

      return {
        user: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
        },
      };
    } catch (err) {
      if (isMongoConnectionError(err)) {
        return {
          error:
            "MongoDB Atlas connection failed: add 0.0.0.0/0 in Atlas Network Access.",
          status: 503,
        };
      }
      throw err;
    }
  },

  listAdmins: async () => {
    return AdminModel.getAll();
  },

  createAdmin: async ({ name, email, password }) => {
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanPassword = String(password || "");

    if (!cleanName) {
      return { error: "Admin name is required", status: 400 };
    }
    if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return { error: "A valid email address is required", status: 400 };
    }
    if (cleanPassword.length < 6) {
      return { error: "Password must be at least 6 characters", status: 400 };
    }

    return AdminModel.create({
      name: cleanName,
      email: cleanEmail,
      password: cleanPassword,
    });
  },

  updateAdmin: async (id, { name, email, password }) => {
    if (email !== undefined && !/^\S+@\S+\.\S+$/.test(String(email).trim())) {
      return { error: "A valid email address is required", status: 400 };
    }
    if (password !== undefined && password !== "" && String(password).length < 6) {
      return { error: "Password must be at least 6 characters", status: 400 };
    }

    const updated = await AdminModel.update(id, { name, email, password });
    if (!updated) {
      return { error: "Admin not found", status: 404 };
    }
    return updated;
  },

  deleteAdmin: async (id, currentAdminId) => {
    const numericId = Number(id);
    if (Number(currentAdminId) === numericId) {
      return { error: "You cannot delete the currently logged-in admin", status: 400 };
    }

    const allAdmins = await AdminModel.getAll();
    if (allAdmins.length <= 1) {
      return { error: "Cannot delete the last remaining admin", status: 400 };
    }

    const deleted = await AdminModel.delete(numericId);
    if (!deleted) {
      return { error: "Admin not found", status: 404 };
    }
    return { message: "Admin deleted successfully" };
  },

  // Get live stats
  getStats: async () => {
    const productStats = await ProductModel.getStats();
    const admins = await AdminModel.getAll();
    return {
      products: productStats.total,
      featured: productStats.featured,
      categories: productStats.categories.length,
      admins: admins.length,
    };
  },
};
