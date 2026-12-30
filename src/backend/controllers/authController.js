// Auth Controller - Business logic
import { AdminModel } from "@/backend/models/Admin";
import jwt from "jsonwebtoken";

const SECRET_KEY = process.env.JWT_SECRET || "your-secret-key-change-in-production";

export const authController = {
  // Login
  login: async (email, password) => {
    if (!email || !password) {
      return { error: "Email and password required", status: 400 };
    }

    const admin = AdminModel.findByEmail(email);

    if (!admin) {
      return { error: "Admin not found", status: 401 };
    }

    // In production, use bcrypt to compare passwords
    if (admin.password !== password) {
      return { error: "Invalid password", status: 401 };
    }

    // Generate JWT token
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
  verifyToken: (token) => {
    try {
      const decoded = jwt.verify(token, SECRET_KEY);
      const admin = AdminModel.findById(decoded.id);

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
      return { error: "Invalid token", status: 401 };
    }
  },

  // Get stats (sample data)
  getStats: () => {
    return {
      products: 24,
      orders: 156,
      users: 342,
      revenue: 12500,
    };
  },
};
