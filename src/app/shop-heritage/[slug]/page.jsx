import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import ProductDetail from "@/components/ProductDetail";
import { productController } from "@/backend/controllers/productController";
import { getProductMetadata, getProductSchema } from "@/lib/seo";

export const instant = false;

function transformProduct(product) {
  let imagesArray = [];
  if (Array.isArray(product.images) && product.images.length > 0) {
    imagesArray = product.images.filter(Boolean);
  } else if (product.mainImage) {
    imagesArray = [product.mainImage];
  }

  const descriptionText = product.description || "";
  const introParagraphs =
    Array.isArray(product.intro) && product.intro.length > 0
      ? product.intro
      : descriptionText
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean);

  return {
    ...product,
    title: product.title || product.name,
    images: imagesArray,
    intro: introParagraphs,
    details: product.details || {
      lead: product.name || product.title || "Heritage Piece",
      paragraphs: introParagraphs.length > 0 ? introParagraphs : ["No details available."],
      features: [product.material, product.period, product.origin].filter(Boolean),
    },
    care: product.care || {
      intro: "Proper care is essential to preserve this heritage piece.",
      tips: [
        { title: "Handling:", text: "Handle with clean, dry hands." },
        { title: "Storage:", text: "Store in a cool, dry place away from direct sunlight." },
      ],
      note: {
        title: "A Note on Preservation",
        text: "For specific care instructions, please contact our team.",
      },
    },
    delivery: product.delivery || {
      intro: "We provide secure and careful delivery of all heritage pieces.",
      items: [
        { title: "Domestic:", text: "Pan-India delivery available for serviceable locations." },
        { title: "International:", text: "Available upon request for select destinations." },
      ],
      closing: "Contact us for shipping timelines and quotes.",
    },
  };
}

export async function generateMetadata({ params }) {
  await connection();
  const { slug } = await params;
  const product = productController.getProductBySlug(slug);
  if (!product || product.error) return {};
  return getProductMetadata(product);
}

async function DynamicProductContent({ paramsPromise }) {
  await connection();
  const { slug } = await paramsPromise;

  const product = productController.getProductBySlug(slug);
  if (!product || product.error) {
    notFound();
  }

  const related = productController.getRelatedProducts(slug, 3);
  const transformedProduct = transformProduct(product);
  const schema = getProductSchema(product);

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
      <ProductDetail product={transformedProduct} related={related} />
    </>
  );
}

export default function Page({ params }) {
  return (
    <Suspense
      fallback={
        <main className="relative w-full pb-16 pt-36 text-center">
          <p className="font-['Times_New_Roman'] text-sm uppercase tracking-[0.1em] text-[#651A1A]">
            Loading Heritage Piece...
          </p>
        </main>
      }
    >
      <DynamicProductContent paramsPromise={params} />
    </Suspense>
  );
}
