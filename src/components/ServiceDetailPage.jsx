import Link from "next/link";
import Reveal from "@/components/Reveal";
import { servicesData } from "@/data/services";
import { getServiceSchema } from "@/lib/seo";

const T = "font-['Times_New_Roman']";
const MAROON = "text-[#651A1A]";
const ORANGE = "text-[#B5651D]";
const LINE = "border-[#E8CFCB]";

export default function ServiceDetailPage({ service }) {
  const otherServices = servicesData.filter((s) => s.slug !== service.slug);
  const schema = getServiceSchema({
    name: service.name,
    description: service.metaDescription,
    path: `/services/${service.slug}`,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <main className="relative w-full overflow-hidden pb-20 pt-28 lg:pb-[8vw] lg:pt-[13vw]">
        {/* Breadcrumb */}
        <div className="px-6 lg:px-[5.3%]">
          <nav
            aria-label="Breadcrumb"
            className={`${T} flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.12em] text-[#2b2b2b]/70`}
          >
            <Link href="/" className="hover:text-[#651A1A] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/services" className="hover:text-[#651A1A] transition-colors">
              Services
            </Link>
            <span>/</span>
            <span className="text-[#651A1A] font-bold">{service.name}</span>
          </nav>
        </div>

        {/* Hero */}
        <section className="mt-8 px-6 lg:mt-[3vw] lg:px-[5.3%]">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-[4vw]">
            <Reveal>
              <p className={`${T} text-[clamp(11px,1.1vw,16px)] font-bold uppercase tracking-[0.12em] text-[#2b2b2b]/75`}>
                {service.no} · {service.categoryLabel}
              </p>
              <h1 className={`${T} mt-3 text-[clamp(28px,3.6vw,54px)] font-normal uppercase leading-[1.2] ${MAROON}`}>
                {service.name}
              </h1>
              <h2 className={`${T} mt-3 text-[clamp(18px,2.1vw,32px)] font-normal leading-[1.35] ${ORANGE}`}>
                {service.headline}
              </h2>
              <p className={`${T} mt-5 max-w-[640px] text-[clamp(13px,1.2vw,18px)] leading-[1.7] text-[#2b2b2b]`}>
                {service.intro}
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href={`/begin-conversation?service=${encodeURIComponent(service.name)}`}
                  className={`${T} inline-flex h-12 items-center justify-center bg-[#651A1A] px-8 text-xs font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#4d1313]`}
                >
                  Begin Conversation
                </Link>
                <Link
                  href="/shop-heritage"
                  className={`${T} inline-flex h-12 items-center justify-center border border-[#651A1A] px-8 text-xs font-bold uppercase tracking-[0.1em] text-[#651A1A] transition-colors hover:bg-[#651A1A] hover:text-white`}
                >
                  Explore Collection
                </Link>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <div className="overflow-hidden border border-[#E8CFCB] bg-[#f8f4ec]/60 p-4">
                <img
                  src={service.image}
                  alt={`${service.name} by Royale Treasure`}
                  decoding="async"
                  className="h-auto w-full object-contain"
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Highlights + Deliverables */}
        <section className="mt-14 px-6 lg:mt-[6vw] lg:px-[5.3%]">
          <Reveal>
            <div className={`grid grid-cols-1 border-y ${LINE} lg:grid-cols-2`}>
              <div className="py-8 lg:py-[3vw] lg:pr-[3vw]">
                <p className={`${T} text-xs font-bold uppercase tracking-[0.12em] text-[#2b2b2b]/70`}>
                  Our Approach
                </p>
                <h3 className={`${T} mt-2 text-[clamp(20px,2vw,30px)] font-normal uppercase ${MAROON}`}>
                  {service.eyebrow}
                </h3>
                <ul className={`${T} mt-5 space-y-3 text-[clamp(13px,1.15vw,17px)] leading-[1.65] text-[#2b2b2b]`}>
                  {service.highlights.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span className={`${ORANGE} shrink-0`}>→</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className={`border-t py-8 ${LINE} lg:border-l lg:border-t-0 lg:py-[3vw] lg:pl-[3vw]`}>
                <p className={`${T} text-xs font-bold uppercase tracking-[0.12em] text-[#2b2b2b]/70`}>
                  Scope of Work
                </p>
                <h3 className={`${T} mt-2 text-[clamp(20px,2vw,30px)] font-normal uppercase ${MAROON}`}>
                  Key Deliverables
                </h3>
                <ul className={`${T} mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2`}>
                  {service.deliverables.map((d) => (
                    <li
                      key={d}
                      className={`border ${LINE} bg-[#f8f4ec]/50 px-4 py-4 text-[clamp(12px,1.05vw,16px)] leading-[1.5] text-[#2b2b2b]`}
                    >
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Other Services */}
        <section className="mt-14 px-6 lg:mt-[6vw] lg:px-[5.3%]">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className={`${T} text-xs font-bold uppercase tracking-[0.12em] text-[#2b2b2b]/70`}>
                  Explore More
                </p>
                <h3 className={`${T} mt-1 text-[clamp(20px,2.2vw,34px)] font-normal uppercase ${MAROON}`}>
                  Related Services
                </h3>
              </div>
              <Link
                href="/services"
                className={`${T} text-xs font-bold uppercase tracking-[0.12em] ${ORANGE} hover:underline`}
              >
                View All Services →
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {otherServices.map((s) => (
                <Link
                  key={s.slug}
                  href={`/services/${s.slug}`}
                  className={`group border ${LINE} p-6 transition-colors hover:border-[#651A1A]`}
                >
                  <p className={`${T} text-xs text-[#2b2b2b]/60`}>{s.no}</p>
                  <h4 className={`${T} mt-2 text-lg font-bold ${MAROON} group-hover:text-[#B5651D] transition-colors`}>
                    {s.name}
                  </h4>
                  <p className={`${T} mt-2 text-sm leading-[1.6] text-[#2b2b2b]/85`}>
                    {s.headline}
                  </p>
                </Link>
              ))}
            </div>
          </Reveal>
        </section>
      </main>
    </>
  );
}
