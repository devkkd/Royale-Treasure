// app/shop-heritage/[slug]/page.jsx
import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail";
import { products as staticProducts } from "@/data/products";
import { getProductMetadata, generateSchemaScript } from "@/lib/seo";

// Allow blocking route for instant navigation
export const instant = false;

function getProduct(slug) {
  return staticProducts.find((p) => p.slug === slug);
}

function getRelated(slug) {
  const product = getProduct(slug);
  if (!product) return [];
  return staticProducts
    .filter((p) => p.slug !== slug && p.category === product.category)
    .slice(0, 3);
}

export function generateStaticParams() {
  return staticProducts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  
  // Try to fetch from API first (using relative URL)
  let product = null;
  try {
    const res = await fetch(`/api/products`, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (res.ok) {
      const allProducts = await res.json();
      product = allProducts.find((p) => p.slug === slug);
    }
  } catch (err) {
    console.log("API fetch failed for metadata");
  }
  
  // Fallback to static data
  if (!product) {
    product = getProduct(slug);
  }
  
  if (!product) return {};
  
  return getProductMetadata(product);
}

export default async function Page({ params }) {
  const { slug } = await params;
  
  // Try to fetch from API using relative URL
  let allProducts = [];
  try {
    console.log("🔍 [slug] page: Fetching products from API for slug:", slug);
    const res = await fetch(`/api/products`, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (res.ok) {
      allProducts = await res.json();
      console.log("✅ API products fetched:", allProducts.length, "products");
    }
  } catch (err) {
    console.log("❌ API fetch failed, using static data:", err.message);
  }
  
  // Use API products if available, otherwise static
  let product = allProducts.length > 0 
    ? allProducts.find((p) => p.slug === slug)
    : getProduct(slug);
  
  if (product) {
    console.log("📄 Found product:", {
      name: product.name || product.title,
      slug: product.slug,
      hasMainImage: !!product.mainImage,
      hasImages: !!product.images && product.images.length > 0,
      imagesLength: product.images ? product.images.length : 0,
    });
  } else {
    console.log("⚠️ Product not found for slug:", slug);
  }
  
  if (!product) notFound();
  
  // Transform product to match ProductDetail expectations
  // Priority: images array > mainImage > empty array
  let imagesArray = [];
  if (product.images && product.images.length > 0) {
    imagesArray = product.images;
  } else if (product.mainImage) {
    imagesArray = [product.mainImage];
  }
  
  const transformedProduct = {
    ...product,
    title: product.title || product.name,
    images: imagesArray,
    intro: product.intro || [product.description || ""],
    details: product.details || {
      lead: "Heritage Piece",
      paragraphs: [product.description || ""],
      features: [product.material, product.period, product.origin].filter(Boolean),
    },
    care: product.care || {
      intro: "Proper care is essential to preserve this heritage piece.",
      tips: [
        { title: "Handling", text: "Handle with clean, dry hands." },
        { title: "Storage", text: "Store in a cool, dry place away from direct sunlight." },
      ],
      note: { title: "Important", text: "For specific care instructions, contact us." },
    },
    delivery: product.delivery || {
      intro: "We provide secure and careful delivery of all products.",
      items: [
        { title: "Domestic", text: "Pan-India delivery available" },
        { title: "International", text: "Available for select locations" },
      ],
      closing: "Contact us for shipping quotes.",
    },
  };

  console.log("✨ Transformed product images:", {
    count: transformedProduct.images.length,
    first: transformedProduct.images[0] ? transformedProduct.images[0].substring(0, 50) : "none",
  });

  // Import schema function
  const { getProductSchema } = await import("@/lib/seo");
  const schema = getProductSchema(product);

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
      <ProductDetail product={transformedProduct} related={[]} />
    </>
  );
}
