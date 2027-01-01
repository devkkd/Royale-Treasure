import ServiceDetailPage from "@/components/ServiceDetailPage";
import { getServiceBySlug } from "@/data/services";
import { buildPageMetadata } from "@/lib/seo";

const service = getServiceBySlug("antique-restoration");

export const metadata = buildPageMetadata({
  title: service.metaTitle,
  description: service.metaDescription,
  path: `/services/${service.slug}`,
  keywords: service.keywords,
  image: service.image,
});

export default function AntiqueRestorationPage() {
  return <ServiceDetailPage service={service} />;
}
