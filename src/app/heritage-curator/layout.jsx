import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Padmini Kumari — Heritage & Art Curator | Royale Treasure",
  description:
    "Discover the curatorial work of Padmini Kumari across heritage restorations, Jaipur Literature Festival, and international cultural exhibitions.",
  path: "/heritage-curator",
  keywords:
    "padmini kumari, saubhagya shree, heritage art curator jaipur, jaipur literature festival decor, royale treasure",
  image: "/images/curator-portrait.webp",
});

export default function HeritageCuratorLayout({ children }) {
  return children;
}
