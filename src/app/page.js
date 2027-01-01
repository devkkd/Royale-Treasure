import HorizontalScroller from "@/components/HorizontalScroller";
import OurPartners from "@/components/OurPartners";
import Philosophy from "@/components/Philosophy";
import {
  HeroSlide,
  StorySlide,
  FounderSlide,
  CollectionSlide,
} from "@/components/Slides";
import Testimonials from "@/components/Testimonials";
import ThreeDoors from "@/components/ThreeDoors";
import WhatWeDo from "@/components/WhatWeDo";
import {
  buildPageMetadata,
  getLocalBusinessSchema,
  getOrganizationSchema,
} from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Luxury Heritage Interior Design in Jaipur | Royale Treasure",
  description:
    "Turnkey heritage interiors, fort restoration and bespoke artefacts for hotels, resorts and private homes. 25+ years, 50+ projects. Start your project.",
  path: "/",
  keywords:
    "luxury heritage interior design jaipur, fort restoration rajasthan, bespoke artefacts, hotel conversion, royale treasure",
});

export default function Home() {
  const organizationSchema = getOrganizationSchema();
  const localBusinessSchema = getLocalBusinessSchema();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />

      <main>
        <HorizontalScroller>
          <HeroSlide />
          <StorySlide />
          <FounderSlide />
          <CollectionSlide />
          {/* <SpacesSlide /> */}
        </HorizontalScroller>
        <WhatWeDo />
        <ThreeDoors />
        <Philosophy />
        <OurPartners />
        <Testimonials />
      </main>
    </>
  );
}
