// Product Controller - Business logic
import { ProductModel } from "@/backend/models/Product";

export const productController = {
  getAllProducts: () => {
    return ProductModel.getAll();
  },

  getFeaturedProducts: () => {
    return ProductModel.getFeatured();
  },

  getProductById: (id) => {
    const product = ProductModel.findById(id);
    if (!product) {
      return { error: "Product not found", status: 404 };
    }
    return product;
  },

  getProductBySlug: (slug) => {
    const product = ProductModel.findBySlug(slug);
    if (!product) {
      return { error: "Product not found", status: 404 };
    }
    return product;
  },

  getRelatedProducts: (slug, limit = 3) => {
    return ProductModel.getRelated(slug, limit);
  },

  getProductsByCategory: (category) => {
    return ProductModel.getByCategory(category);
  },

  createProduct: (productData) => {
    const productName = (productData?.name || productData?.title || "").trim();
    if (!productName) {
      return { error: "Product name is required", status: 400 };
    }

    return ProductModel.create({ ...productData, name: productName });
  },

  updateProduct: (id, updateData) => {
    const updated = ProductModel.update(id, updateData);
    if (!updated) {
      return { error: "Product not found", status: 404 };
    }
    return updated;
  },

  deleteProduct: (id) => {
    const deleted = ProductModel.delete(id);
    if (!deleted) {
      return { error: "Product not found", status: 404 };
    }
    return { message: "Product deleted successfully" };
  },

  getProductStats: () => {
    return ProductModel.getStats();
  },
};
