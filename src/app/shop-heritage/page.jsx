import ShopHeritagePage from "@/components/ShopHeritagePage";
import { productController } from "@/backend/controllers/productController";
import { buildPageMetadata, getShopCollectionSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Heritage & Antique Furniture in Jaipur | Royale Treasure",
  description:
    "Source statement heritage furniture and artefacts for hotels, restaurants and private residences. Curated in Jaipur. Enquire for curation and delivery.",
  path: "/shop-heritage",
  keywords:
    "heritage furniture jaipur, antique furniture india, bespoke dining table, stained glass furniture, royale treasure",
  image: "/images/products/1.webp",
});

function toCardProduct(p) {
  const cover = p.images?.[0] || p.mainImage || "";
  return {
    id: p.id,
    name: p.name || p.title,
    title: p.title || p.name,
    slug: p.slug,
    category: p.category || "Heritage Collection",
    tagline: p.tagline || "",
    mainImage: cover,
    images: cover ? [cover] : [],
    status: p.status || "in-stock",
  };
}

export default async function Page() {
  const allProducts = await productController.getAllProducts();
  const cardProducts = (Array.isArray(allProducts) ? allProducts : []).map(toCardProduct);
  const collectionSchema = getShopCollectionSchema(cardProducts);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <ShopHeritagePage initialProducts={cardProducts} />
    </>
  );
}
