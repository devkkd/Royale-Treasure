// Product Model - Database layer
import fs from "fs";
import path from "path";

const PRODUCTS_FILE = path.join(process.cwd(), "data", "products.json");

// Ensure data directory exists
function ensureDataDir() {
  const dir = path.dirname(PRODUCTS_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Load products from file
function loadProducts() {
  ensureDataDir();
  if (!fs.existsSync(PRODUCTS_FILE)) {
    // Create default products
    const defaultProducts = [
      {
        id: 1,
        name: "The Marquee Dining Hall",
        slug: "the-marquee-dining-hall",
        category: "Heritage Furniture",
        subcategory: "Event Dining",
        tagline: "A Celebration of Gathering",
        description: `Sample description for The Marquee Dining Hall. Replace this with the story of the piece—its character, craftsmanship, and the spaces it suits.

Add a second paragraph here, or delete this line if one paragraph is enough.`,
        period: "To be confirmed",
        material: "Wood, species to be identified",
        origin: "To be confirmed",
        priceRange: {
          min: 120000,
          max: 350000,
          currency: "INR",
        },
        mainImage: "/images/products/1.png",
        images: [
          "/images/products/1.png",
          "/images/products/1.png",
          "/images/products/1.png",
          "/images/products/1.png",
          "/images/products/1.png",
          "/images/products/1.png",
          "/images/products/1.png",
        ],
        dimensions: {
          length: "To be confirmed",
          width: "To be confirmed",
          height: "To be confirmed",
        },
        condition: "Excellent",
        status: "in-stock",
        featured: true,
        seo: {
          metaTitle: "The Marquee Dining Hall - Heritage Furniture | Royale Treasure",
          metaDescription: "Discover this exquisite heritage dining furniture piece. Handcrafted excellence with timeless appeal.",
          keywords: "heritage furniture, dining hall, antique dining, handcrafted furniture",
          schema: "Product",
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 2,
        name: "Golden Trinket Box",
        slug: "golden-trinket-box",
        category: "Decorative Objects",
        subcategory: "Storage",
        tagline: "Handcrafted elegance",
        description: "Complete vintage jewelry collection",
        period: "19th Century",
        material: "Brass with golden inlays",
        origin: "India",
        priceRange: {
          min: 15000,
          max: 25000,
          currency: "INR",
        },
        mainImage: "/images/products/2.png",
        images: ["/images/products/2.png"],
        dimensions: {
          length: "30cm",
          width: "20cm",
          height: "15cm",
        },
        condition: "Good",
        status: "in-stock",
        featured: false,
        seo: {
          metaTitle: "Golden Trinket Box - Vintage Decorative Objects | Royale Treasure",
          metaDescription: "Handcrafted brass trinket box with golden inlays from the 19th century. A perfect addition to any heritage collection.",
          keywords: "vintage trinket box, brass box, decorative objects, antique storage",
          schema: "Product",
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 3,
        name: "Royal Marble Sculpture",
        slug: "royal-marble-sculpture",
        category: "Art & Sculpture",
        subcategory: "Marble",
        tagline: "Limited edition",
        description: "Limited edition marble sculpture",
        period: "20th Century",
        material: "Italian Marble",
        origin: "Italy",
        priceRange: {
          min: 50000,
          max: 100000,
          currency: "INR",
        },
        mainImage: "/images/products/3.png",
        images: ["/images/products/3.png"],
        dimensions: {
          length: "40cm",
          width: "30cm",
          height: "60cm",
        },
        condition: "Pristine",
        status: "out-of-stock",
        featured: true,
        seo: {
          metaTitle: "Royal Marble Sculpture - Italian Art | Royale Treasure",
          metaDescription: "Exquisite Italian marble sculpture with pristine condition. A limited edition piece of refined artistry.",
          keywords: "marble sculpture, Italian marble, art collection, limited edition",
          schema: "Product",
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(defaultProducts, null, 2));
    return defaultProducts;
  }
  return JSON.parse(fs.readFileSync(PRODUCTS_FILE, "utf8"));
}

// Save products to file
function saveProducts(products) {
  ensureDataDir();
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));
}

export const ProductModel = {
  // Find product by id
  findById: (id) => {
    const products = loadProducts();
    return products.find((product) => product.id === id);
  },

  // Find product by slug
  findBySlug: (slug) => {
    const products = loadProducts();
    return products.find((product) => product.slug === slug);
  },

  // Get all products
  getAll: () => {
    return loadProducts();
  },

  // Get featured products
  getFeatured: () => {
    const products = loadProducts();
    return products.filter((p) => p.featured);
  },

  // Get by category
  getByCategory: (category) => {
    const products = loadProducts();
    return products.filter((p) => p.category === category);
  },

  // Create new product
  create: (productData) => {
    const products = loadProducts();
    const newProduct = {
      id: products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1,
      slug: productData.name
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^\w-]/g, ""),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...productData,
    };
    products.push(newProduct);
    saveProducts(products);
    return newProduct;
  },

  // Update product
  update: (id, updateData) => {
    const products = loadProducts();
    const index = products.findIndex((product) => product.id === id);
    if (index === -1) return null;

    products[index] = {
      ...products[index],
      ...updateData,
      updatedAt: new Date().toISOString(),
    };
    saveProducts(products);
    return products[index];
  },

  // Delete product
  delete: (id) => {
    const products = loadProducts();
    const filtered = products.filter((product) => product.id !== id);
    saveProducts(filtered);
    return true;
  },

  // Get stats
  getStats: () => {
    const products = loadProducts();
    return {
      total: products.length,
      featured: products.filter((p) => p.featured).length,
      categories: [...new Set(products.map((p) => p.category))],
    };
  },
};
