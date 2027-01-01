import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "25+ Years of Heritage Restoration | Royale Treasure",
  description:
    "See how a Jaipur design house restores historic spaces for modern use, from first concept to final execution. Explore our approach to heritage.",
  path: "/legacy",
  keywords:
    "heritage restoration legacy jaipur, fort in rajasthan, architectural conservation, royale treasure",
  image: "/images/legacy/1.webp",
});

export default function LegacyLayout({ children }) {
  return children;
}
