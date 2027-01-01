import Link from "next/link";
import Reveal from "@/components/Reveal";
import { servicesData } from "@/data/services";
import { buildPageMetadata, getServiceSchema } from "@/lib/seo";

const T = "font-['Times_New_Roman']";
const MAROON = "text-[#651A1A]";
const ORANGE = "text-[#B5651D]";
const LINE = "border-[#E8CFCB]";

export const metadata = buildPageMetadata({
  title: "Heritage Restoration & Interior Services | Royale Treasure",
  description:
    "From fort restoration to hotel conversion, get design, restoration and execution from one Jaipur team. Share your property brief for a consultation.",
  path: "/services",
  keywords:
    "heritage restoration jaipur, luxury interior design, hotel conversion, antique restoration, art installation, royale treasure",
});

export default function ServicesPage() {
  const schema = getServiceSchema({
    name: "Heritage Restoration & Luxury Interior Design Services",
    description:
      "Turnkey interior design, fort and heritage restoration, hotel conversion, bespoke artefacts, art installations, and antique restoration from Royale Treasure in Jaipur.",
    path: "/services",
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <main className="relative w-full overflow-hidden pb-20 pt-28 lg:pb-[8vw] lg:pt-[13vw]">
        {/* Intro */}
        <section className="px-6 text-center">
          <Reveal>
            <p className={`${T} text-[clamp(11px,1.5vw,22px)] font-bold uppercase tracking-[0.12em] ${MAROON}`}>
              Our Services
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h1 className={`${T} mt-3 text-[clamp(26px,3.3vw,52px)] font-normal uppercase leading-[1.25] ${MAROON} lg:mt-[1.8vw]`}>
              Heritage Restoration &amp;{" "}
              <span className={ORANGE}>Interior Services</span>
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className={`${T} mx-auto mt-4 max-w-[760px] text-[clamp(13px,1.25vw,19px)] leading-[1.7] text-[#2b2b2b] lg:mt-[1.8vw]`}>
              From fort restoration and heritage hotel conversions to luxury interiors, rare artefacts,
              and bespoke art installations — Royale Treasure delivers design, conservation, and
              turnkey execution from one Jaipur studio.
            </p>
          </Reveal>
        </section>

        {/* Services Grid */}
        <section className="mt-12 px-6 lg:mt-[5vw] lg:px-[5.3%]">
          <div className={`grid grid-cols-1 border-t ${LINE} md:grid-cols-2 lg:grid-cols-3`}>
            {servicesData.map((s, i) => (
              <Reveal
                key={s.slug}
                delay={i * 70}
                className={`flex flex-col justify-between border-b ${LINE} px-2 py-8 md:px-6 lg:p-[2.2vw] ${
                  i % 2 === 1 ? "md:border-l lg:border-l-0" : ""
                } ${i % 3 !== 0 ? "lg:border-l" : ""}`}
              >
                <div>
                  <div className="aspect-[16/10] overflow-hidden bg-[#f8f4ec] mb-5 border border-[#E8CFCB]/70">
                    <img
                      src={s.image}
                      alt={`${s.name} — Royale Treasure Jaipur`}
                      loading={i < 3 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className={`${T} text-xs uppercase tracking-[0.12em] text-[#2b2b2b]/65`}>
                    {s.no} · {s.categoryLabel}
                  </p>
                  <h2 className={`${T} mt-2 text-[clamp(20px,1.8vw,28px)] font-bold ${MAROON}`}>
                    {s.name}
                  </h2>
                  <p className={`${T} mt-1 text-[clamp(14px,1.15vw,18px)] ${ORANGE}`}>
                    {s.headline}
                  </p>
                  <p className={`${T} mt-3 text-[clamp(12px,1vw,16px)] leading-[1.65] text-[#2b2b2b]`}>
                    {s.intro}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between pt-4 border-t border-[#E8CFCB]/60">
                  <Link
                    href={`/services/${s.slug}`}
                    className={`${T} text-xs font-bold uppercase tracking-[0.1em] ${MAROON} hover:text-[#B5651D] transition-colors`}
                  >
                    Explore {s.name} →
                  </Link>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mt-14 px-6 text-center lg:mt-[6vw]">
          <Reveal>
            <h2 className={`${T} text-[clamp(22px,2.3vw,36px)] font-normal ${MAROON}`}>
              Planning a Heritage Restoration or Interior Project?
            </h2>
            <p className={`${T} mx-auto mt-3 max-w-[640px] text-[clamp(13px,1.15vw,17px)] leading-[1.65] text-[#2b2b2b]`}>
              Share your property brief, timeline, and vision with our Jaipur team for a private consultation.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <Link
                href="/begin-conversation"
                className={`${T} inline-flex h-12 items-center justify-center bg-[#651A1A] px-8 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#4d1313]`}
              >
                Begin Conversation
              </Link>
              <Link
                href="/contact-us"
                className={`${T} inline-flex h-12 items-center justify-center border border-[#651A1A] px-8 text-xs font-bold uppercase tracking-[0.1em] text-[#651A1A] transition-colors hover:bg-[#651A1A] hover:text-white`}
              >
                Visit Jaipur Showroom
              </Link>
            </div>
          </Reveal>
        </section>
      </main>
    </>
  );
}
