// Product Controller - Business logic
import { ProductModel } from "@/backend/models/Product";

export const productController = {
  // Get all products
  getAllProducts: () => {
    return ProductModel.getAll();
  },

  // Get featured products
  getFeaturedProducts: () => {
    return ProductModel.getFeatured();
  },

  // Get product by ID
  getProductById: (id) => {
    const product = ProductModel.findById(parseInt(id));
    if (!product) {
      return { error: "Product not found", status: 404 };
    }
    return product;
  },

  // Get product by slug
  getProductBySlug: (slug) => {
    const product = ProductModel.findBySlug(slug);
    if (!product) {
      return { error: "Product not found", status: 404 };
    }
    return product;
  },

  // Get by category
  getProductsByCategory: (category) => {
    return ProductModel.getByCategory(category);
  },

  // Create product
  createProduct: (productData) => {
    if (!productData.name) {
      return { error: "Product name is required", status: 400 };
    }

    const newProduct = ProductModel.create(productData);
    return newProduct;
  },

  // Update product
  updateProduct: (id, updateData) => {
    const updated = ProductModel.update(parseInt(id), updateData);
    if (!updated) {
      return { error: "Product not found", status: 404 };
    }
    return updated;
  },

  // Delete product
  deleteProduct: (id) => {
    const product = ProductModel.findById(parseInt(id));
    if (!product) {
      return { error: "Product not found", status: 404 };
    }

    ProductModel.delete(parseInt(id));
    return { message: "Product deleted successfully" };
  },

  // Get product stats
  getProductStats: () => {
    return ProductModel.getStats();
  },
};
