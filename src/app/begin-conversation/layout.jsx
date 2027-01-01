import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Discuss Your Heritage Project | Royale Treasure",
  description:
    "Planning a restoration, hotel conversion or luxury interior? Share your property, location and timeline. Our Jaipur team replies within 24 hours.",
  path: "/begin-conversation",
  keywords:
    "heritage project enquiry jaipur, hotel conversion consultation, antique enquiry, royale treasure",
});

export default function BeginConversationLayout({ children }) {
  return children;
}
