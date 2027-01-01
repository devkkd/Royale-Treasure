"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Fragment, useEffect, useRef, useState } from "react";

const T = "font-['Times_New_Roman']";
const MAROON = "text-[#651A1A]";
const ORANGE = "text-[#B5651D]";

const h1 = `${T} text-[clamp(32px,5vw,56px)] font-normal uppercase leading-[1.3] ${MAROON}`;
const h2 = `${T} text-[clamp(24px,3.5vw,44px)] font-normal uppercase leading-[1.3] ${MAROON}`;
const h3 = `${T} text-[clamp(18px,2.5vw,32px)] font-bold uppercase leading-[1.3] ${ORANGE}`;
const eyebrow = `${T} text-[clamp(10px,0.95vw,14px)] uppercase leading-[1.6] tracking-[0.15em] text-[#2b2b2b]`;
const body = `${T} text-[clamp(11px,0.95vw,15px)] leading-[1.65] text-[#2b2b2b]`;
const bodyLarge = `${T} text-[clamp(12px,1.1vw,16px)] leading-[1.7] text-[#2b2b2b]`;

const Lines = ({ lines }) =>
  lines.map((l, i) => (
    <Fragment key={i}>
      {l}
      {i < lines.length - 1 && (
        <>
          <span className="lg:hidden"> </span>
          <br className="hidden lg:block" />
        </>
      )}
    </Fragment>
  ));

// ─── Scroll reveal component ──────────────────────────────────────────────────
function Reveal({ className = "", delay = 0, children }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -4% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`${className} transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
        on ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      }`}
    >
      {children}
    </div>
  );
}

export default function FoundingTeamPage() {
  return (
    <>
      <Header />

      <main className="min-h-screen pt-[120px] md:pt-[150px] pb-0">
        
        {/* Hero Section */}
        <section className="py-[6vw] md:py-[8vw] px-[5.3%]">
          <Reveal>
            <h1 className={h1}>
              The Founding Team
            </h1>
          </Reveal>

          <Reveal delay={80}>
            <p className={`${h2} mt-4 md:mt-[1.5vw] ${ORANGE}`}>
              Vision. Leadership. Stewardship.
            </p>
          </Reveal>

          <Reveal delay={160}>
            <p className={`${bodyLarge} mt-6 md:mt-[2vw] max-w-[800px] leading-[1.8]`}>
              Royal Treasure was founded on a shared vision to preserve, celebrate, and seamlessly integrate India's rich cultural heritage and artistic legacy into contemporary spaces. Each founder brings distinct expertise, complementary strengths, and an unwavering commitment to excellence.
            </p>
          </Reveal>
        </section>

        {/* Divider */}
        <div className="px-[5.3%]">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#E8CBC7] to-transparent" />
        </div>

        {/* Vikramaditya Section */}
        <section className="py-[8vw] md:py-[10vw] px-[5.3%]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[6vw] md:gap-[4vw] items-center">
            
            {/* Portrait */}
            <Reveal>
              <div className="relative h-[300px] md:h-[400px] lg:h-[800px]  rounded-lg">
                <img
                  src="/images/founder-right.png"
                  alt="Vikramaditya Singh Bijoliya"
                  className="w-full h-full object-contain"
                />
              </div>
            </Reveal>

            {/* Content */}
            <Reveal delay={120}>
              <div>
                <p className={eyebrow}>Founder & CEO</p>
                
                <h2 className={`${h2} mt-2`}>
                  Vikramaditya Singh<br/>Bijoliya
                </h2>

                <p className={`${ORANGE} ${T} text-[clamp(14px,1.5vw,20px)] mt-2 font-bold`}>
                  Design Director & Heritage Visionary
                </p>

                <p className={`${bodyLarge} mt-6 md:mt-[2vw]`}>
                  With over 25 years of expertise in heritage preservation and architectural restoration, Vikramaditya is the creative force behind Royal Treasure's design philosophy. His deep understanding of traditional craftsmanship, combined with contemporary design sensibilities, defines the brand's distinctive aesthetic.
                </p>

                <div className="mt-6 md:mt-[3vw]">
                  <h4 className={h3}>Key Responsibilities</h4>
                  <ul className={`${bodyLarge} mt-3 md:mt-[1.5vw] space-y-2`}>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>Design Direction & Strategy</strong> — Oversees all creative decisions, design philosophy, and brand aesthetic across projects</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>Heritage Restoration</strong> — Leads architectural restoration and conservation of historical properties and heritage sites</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>Project Execution</strong> — Manages end-to-end delivery of luxury interiors and heritage projects</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>Artisan Partnerships</strong> — Cultivates relationships with master craftspeople and traditional artisans</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>Client Consultation</strong> — Works directly with high-end clientele and institutional partners</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>Quality Assurance</strong> — Ensures every project meets Royal Treasure's exacting standards</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 md:mt-[3vw] p-4 md:p-6 rounded-lg bg-[#faf8f7] border border-[#E8CBC7]">
                  <p className={`${T} text-[clamp(13px,1.1vw,16px)] italic leading-[1.6] ${MAROON}`}>
                    "The finest things are made to last if someone cares enough to preserve them. Heritage isn't something we lock away—it's something we integrate into the present, ensuring it thrives for generations to come."
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Divider */}
        <div className="px-[5.3%]">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#E8CBC7] to-transparent" />
        </div>

        {/* Padmini Section */}
        <section className="py-[8vw] md:py-[10vw] px-[5.3%]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[6vw] md:gap-[4vw] items-center">
            
            {/* Content (reversed on desktop) */}
            <Reveal delay={120} className="md:order-2">
              <div>
                <p className={eyebrow}>Co-Founder & Creative Director</p>
                
                <h2 className={`${h2} mt-2`}>
                  Padmini Kumari<br/>Saubhagya Shree
                </h2>

                <p className={`${ORANGE} ${T} text-[clamp(14px,1.5vw,20px)] mt-2 font-bold`}>
                  Art Curator & Cultural Ambassador
                </p>

                <p className={`${bodyLarge} mt-6 md:mt-[2vw]`}>
                  An accomplished entrepreneur and art curator with 25+ years of experience, Padmini is the cultural heart of Royal Treasure. Her expertise in heritage exhibitions, artistic installations, and international cultural diplomacy elevates the brand's mission to celebrate India's artistic legacy on global stages.
                </p>

                <div className="mt-6 md:mt-[3vw]">
                  <h4 className={h3}>Key Responsibilities</h4>
                  <ul className={`${bodyLarge} mt-3 md:mt-[1.5vw] space-y-2`}>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>Curation & Collections</strong> — Selects, authenticates, and curates exceptional pieces and antiques</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>Cultural Exhibitions</strong> — Conceptualizes and executes heritage exhibitions and artistic installations</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>International Representation</strong> — Serves as cultural ambassador, promoting Indian arts on global platforms</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>Institutional Partnerships</strong> — Builds relationships with cultural institutions, galleries, and heritage organizations</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>Community Engagement</strong> — Leads educational and philanthropic outreach initiatives</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-[#B5651D] flex-shrink-0">▪</span>
                      <span><strong>Brand Storytelling</strong> — Weaves narratives that honor heritage and celebrate cultural significance</span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 md:mt-[3vw] p-4 md:p-6 rounded-lg bg-[#faf8f7] border border-[#E8CBC7]">
                  <p className={`${T} text-[clamp(13px,1.1vw,16px)] italic leading-[1.6] ${MAROON}`}>
                    "Culture is the soul of a people. By preserving and celebrating our artistic heritage, we don't just honor the past—we create meaningful connections that transcend boundaries and inspire future generations."
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Portrait (reversed on desktop) */}
            <Reveal className="md:order-1">
              <div className="relative h-[300px] md:h-[400px] lg:h-[800px] rounded-lg">
                <img
                  src="/images/curator-portrait.png"
                  alt="Padmini Kumari"
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.src = "/images/footer-logo.png";
                  }}
                />
              </div>
            </Reveal>
          </div>
        </section>

        {/* Divider */}
        <div className="px-[5.3%]">
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#E8CBC7] to-transparent" />
        </div>

        {/* Shared Values Section */}
        <section className="py-[8vw] md:py-[10vw] px-[5.3%]">
          <Reveal>
            <div className="text-center mb-[4vw]">
              <h2 className={h2}>Shared Values & Vision</h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {[
              {
                title: "Authenticity",
                desc: "Unwavering commitment to genuine craftsmanship, historical accuracy, and cultural integrity in every project"
              },
              {
                title: "Stewardship",
                desc: "Responsibility to preserve heritage, protect artisan traditions, and ensure their continuity for future generations"
              },
              {
                title: "Excellence",
                desc: "Pursuit of the highest standards in design, curation, restoration, and execution across all endeavors"
              },
              {
                title: "Impact",
                desc: "Creating meaningful cultural experiences that celebrate heritage, educate communities, and inspire change"
              }
            ].map((v, i) => (
              <Reveal key={i} delay={i * 100}>
                <div className="p-6 rounded-lg border border-[#E8CBC7] hover:border-[#B5651D] transition-colors duration-300 h-full">
                  <h4 className={h3}>{v.title}</h4>
                  <p className={`${bodyLarge} mt-3`}>{v.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-[8vw] md:py-[10vw] px-[5.3%]">
          <Reveal>
            <div className="max-w-[800px]">
              <h2 className={`${h2} mb-[2vw]`}>
                Let's Create Together
              </h2>

              <p className={`${bodyLarge} leading-[1.8] mb-[3vw]`}>
                Whether you're seeking to restore a heritage property, curate an art collection, or create an experience that honors cultural significance, the founding team at Royal Treasure is ready to bring your vision to life with expertise, passion, and unwavering attention to detail.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <a href="/begin-conversation">
                  <button
                    className={`${T} flex h-[48px] md:h-[52px] w-full sm:w-auto px-8 md:px-12 items-center justify-center bg-[#651A1A] text-[12px] md:text-[13px] font-bold uppercase tracking-[0.02em] text-white transition-all duration-300 hover:opacity-85 hover:bg-[#8B2323]`}
                  >
                    Begin Conversation
                  </button>
                </a>

                <a href="/contact-us">
                  <button
                    className={`${T} flex h-[48px] md:h-[52px] w-full sm:w-auto px-8 md:px-12 items-center justify-center border-2 border-[#651A1A] text-[12px] md:text-[13px] font-bold uppercase tracking-[0.02em] text-[#651A1A] transition-all duration-300 hover:bg-[#651A1A] hover:text-white`}
                  >
                    Get In Touch
                  </button>
                </a>
              </div>
            </div>
          </Reveal>
        </section>

      </main>

      {/* <Footer /> */}
    </>
  );
}
