import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Heritage Design & Restoration Experts | Royale Treasure",
  description:
    "Meet Vikramaditya Singh Bijoliya and Padmini Kumari, the founders who lead heritage restoration, luxury interiors and art curation projects.",
  path: "/founding-team",
  keywords:
    "vikramaditya singh bijoliya, padmini kumari, heritage design experts jaipur, royale treasure founders",
  image: "/images/founder-right.webp",
});

export default function FoundingTeamLayout({ children }) {
  return children;
}
