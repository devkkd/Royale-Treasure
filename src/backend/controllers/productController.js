// Product Controller - Business logic
import { ProductModel } from "@/backend/models/Product";

export const productController = {
  getAllProducts: async () => {
    return ProductModel.getAll();
  },

  getFeaturedProducts: async () => {
    return ProductModel.getFeatured();
  },

  getProductById: async (id) => {
    const product = await ProductModel.findById(id);
    if (!product) {
      return { error: "Product not found", status: 404 };
    }
    return product;
  },

  getProductBySlug: async (slug) => {
    const product = await ProductModel.findBySlug(slug);
    if (!product) {
      return { error: "Product not found", status: 404 };
    }
    return product;
  },

  getRelatedProducts: async (slug, limit = 3) => {
    return ProductModel.getRelated(slug, limit);
  },

  getProductsByCategory: async (category) => {
    return ProductModel.getByCategory(category);
  },

  createProduct: async (productData) => {
    const productName = (productData?.name || productData?.title || "").trim();
    if (!productName) {
      return { error: "Product name is required", status: 400 };
    }

    return ProductModel.create({ ...productData, name: productName });
  },

  updateProduct: async (id, updateData) => {
    const updated = await ProductModel.update(id, updateData);
    if (!updated) {
      return { error: "Product not found", status: 404 };
    }
    return updated;
  },

  deleteProduct: async (id) => {
    const deleted = await ProductModel.delete(id);
    if (!deleted) {
      return { error: "Product not found", status: 404 };
    }
    return { message: "Product deleted successfully" };
  },

  getProductStats: async () => {
    return ProductModel.getStats();
  },
};
