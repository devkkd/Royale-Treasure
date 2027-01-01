"use client";

import { Fragment, useEffect, useRef, useState } from "react";

// ─── Type styles (measured from the Figma screens) ────────────────────────────
const T = "font-['Times_New_Roman']";
const MAROON = "text-[#651A1A]";
const ORANGE = "text-[#B5651D]";

const h1 = `${T} text-[clamp(27px,3.9vw,54px)] font-normal uppercase leading-[1.2] ${MAROON}`;
const h2 = `${T} text-[clamp(22px,2.6vw,44px)] font-normal uppercase leading-[1.7] ${MAROON}`;
const eyebrow = `${T} text-[clamp(10px,1.47vw,22px)] font-bold uppercase leading-[1.6] text-[#2b2b2b]`;
const bodyL = `${T} text-[clamp(10px,1.15vw,17px)] leading-[1.65] text-[#2b2b2b]`;
const bodyS = `${T} text-[clamp(10px,0.95vw,15px)] leading-[1.65] text-[#2b2b2b]`;

// Layout switches to the exact Figma positions from `lg` upwards; below that it stacks.
// Lines break like Figma on desktop and flow naturally on smaller screens.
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

// ─── Scroll reveal (soft fade + rise) ─────────────────────────────────────────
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
      className={`${className} transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${on ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
        }`}
    >
      {children}
    </div>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const expertise = [
  {
    title: ["Design", "Direction"],
    text: "Creating distinctive spaces with character, purpose, and timeless appeal.",
    icon: "/images/legacy/icon-1.png",
  },
  {
    title: ["Heritage", "Restoration"],
    text: "Preserving architectural identity while respecting traditional craftsmanship.",
    icon: "/images/legacy/icon-2.png",
  },
  {
    title: ["Project", "Consultancy"],
    text: "Providing strategic direction from concept and planning through execution.",
    icon: "/images/legacy/icon-3.png",
  },
  {
    title: ["Execution", "Leadership"],
    text: "Ensuring every detail is delivered with precision, quality, and care.",
    icon: "/images/legacy/icon-4.png",
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export default function LegacyPage() {
  return (
    <main className="relative w-full overflow-hidden">
      {/* ───────────────── HERO / INTRO SECTION ───────────────── */}
      <section className="flex flex-col gap-6 px-6 py-16 max-lg:items-center max-lg:text-center lg:py-24 lg:pl-20 lg:pt-60">
        <Reveal>
          <h1 className={h1}>Our Legacy</h1>
        </Reveal>

        <Reveal delay={80}>
          <h2 className={`${T} text-[clamp(17px,2.5vw,42px)] font-normal leading-[1.3] ${ORANGE}`}>
            Preserving Stories. Restoring Beauty. Creating Timeless Spaces.
          </h2>
        </Reveal>

        <Reveal delay={160} className="max-w-4xl">
          <p className={`${T} text-[clamp(10px,1.18vw,18px)] leading-[1.65] text-[#2b2b2b]`}>
            <Lines
              lines={[
                "Royale Treasure is built on a deep appreciation for history, craftsmanship, and the extraordinary objects that carry stories across generations.",
                "For us, heritage is not something to simply preserve behind glass. It is something to understand, restore, and thoughtfully bring into the present.",
              ]}
            />
          </p>
        </Reveal>
      </section>
      {/* ───────────────── SECTION A : What we believe in ───────────────── */}
      <section className="flex flex-col lg:flex-row gap-8 lg:gap-12 px-6 py-1 max-lg:items-center max-lg:text-center">
        <Reveal className="lg:w-1/2 flex flex-col justify-center">
          <p className={eyebrow}>What We Believe In</p>
          <h2 className={`${h2} mt-3 lg:mt-[1.5vw]`}>
            Heritage is not a style,
            <br />
            it is a responsibility
          </h2>
          <p className={`${bodyS} mt-4 lg:mt-[1.8vw]`}>
            <Lines
              lines={[
                "We believe every historic space, antique object, and handcrafted piece deserves an",
                "approach that understands its past before shaping its future.",
              ]}
            />
          </p>
        </Reveal>

        <Reveal delay={120} className="lg:w-1/2">
          <img src="/images/legacy/1.webp" alt="Heritage interior" loading="lazy" decoding="async" className="h-auto w-full object-contain" />
        </Reveal>
      </section>
      {/* ───────────────── EXPERTISE HEADING ───────────────── */}
      <section className="px-6 py-8 lg:py-12 border-t border-[#2b2b2b]/10">
        <Reveal>
          <p className={eyebrow}>A Curator of Spaces, Stories &amp; Structure</p>
          <h2 className={`${T} text-[clamp(22px,2.6vw,44px)] font-normal uppercase leading-[1.2] ${MAROON} mt-2 lg:mt-[1.2vw]`}>
            Personal Expertise
          </h2>
        </Reveal>
      </section>

      {/* ───────────────── EXPERTISE GRID ───────────────── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-t border-[#2b2b2b]/25">
        {expertise.map((e, i) => (
          <Reveal
            key={e.title.join("")}
            delay={i * 110}
            className={`flex flex-col items-center border-b border-[#2b2b2b]/25 px-5 py-8 text-center lg:border-b-0 lg:px-6 lg:py-12 ${i > 0 ? "border-l border-[#2b2b2b]/25 lg:border-l" : ""
              }`}
          >
            <img
              src={e.icon}
              alt=""
              aria-hidden="true"
              className="h-[clamp(40px,5.8vw,86px)] w-auto object-contain"
            />
            <h3 className={`${T} mt-4 text-[clamp(11px,1.45vw,20px)] font-bold leading-[1.6] text-[#2b2b2b]`}>
              {e.title[0]}
              <br />
              {e.title[1]}
            </h3>
            <p className={`${T} mt-3 text-[clamp(9.5px,0.95vw,14px)] leading-[1.65] text-[#2b2b2b]`}>{e.text}</p>
          </Reveal>
        ))}
      </section>



      {/* ───────────────── SECTION B : Rooted in Rajasthan ───────────────── */}
      <section className="flex flex-col lg:flex-row-reverse gap-8 lg:gap-12 px-6 py-16 lg:py-24 max-lg:items-center max-lg:text-center">
        <Reveal className="lg:w-1/2 flex flex-col justify-center">
          <p className={eyebrow}>Rooted in Rajasthan</p>
          <h2 className={`${h2} mt-3 lg:mt-[1.5vw]`}>
            Inspired by a land of
            <br />
            kings, forts &amp;
            <br />
            craftsmanship
          </h2>
          <p className={`${bodyS} mt-4 lg:mt-[1.4vw]`}>
            <Lines
              lines={[
                "Rajasthan has always been a living archive of architecture, art, and extraordinary craftsmanship.",
                "Its forts, palaces, havelis, artisans, and traditions continue to inspire everything we do at Royale",
                "Treasure.",
                "Our roots give us a deep understanding of heritage not simply as history, but as a living cultural",
                "language that continues to evolve.",
              ]}
            />
          </p>
          <Reveal delay={200} className="mt-6 lg:mt-[2vw]">
            <a
              href="https://www.fortinrajasthan.com"
              target="_blank"
              rel="noopener noreferrer"
              className={`${T} inline-flex h-12 items-center justify-center bg-[#651A1A] px-6 text-[clamp(9px,1.05vw,15px)] font-bold uppercase text-white transition-opacity duration-300 hover:opacity-85 lg:h-[3.5vw]`}
            >
              Visit Fort in Rajasthan →
            </a>
          </Reveal>
        </Reveal>

        <Reveal delay={120} className="lg:w-1/2">
          <img src="/images/legacy/2.webp" alt="Rajasthan haveli" loading="lazy" decoding="async" className="h-auto w-full object-contain" />
        </Reveal>
      </section>

      {/* ───────────────── SECTION C : Fort in Rajasthan ───────────────── */}
      <section className="flex flex-col lg:flex-row gap-8 lg:gap-12 px-6 py-16 lg:py-24 max-lg:items-center max-lg:text-center">
        <Reveal className="lg:flex-1 flex flex-col justify-center">
          <div className="mb-6 lg:mb-0 max-lg:max-w-xs max-lg:mx-auto">
            <img src="/images/legacy/fort.png" alt="Fort in Rajasthan" className="h-auto w-auto object-contain" />
          </div>
          <h2 className={`${h2} mt-4 lg:mt-0`}>
            Fort in
            <br />
            Rajasthan
          </h2>
          <p className={`${bodyS} mt-4 lg:mt-[1.5vw]`}>
            <Lines
              lines={[
                <>
                  <strong>Founded in 2020 by Mr. Veer, Fort in Rajasthan</strong> is
                </>,
                "an Indian hospitality brand that offers the best resorts,",
                "hotels, and Rajasthani experiences across India and",
                "beyond. Our commitment is to promote Rajasthan's",
                "rich heritage and hospitality. We also offer exceptional",
                "fine dining experiences in Dubai and London.",
              ]}
            />
          </p>

          <p className={`${bodyS} mt-4 lg:mt-[1.1vw]`}>
            <Lines
              lines={[
                "Fort in Rajasthan is known worldwide for its",
                "immersive Rajasthani-themed experiences, authentic",
                "food, folk music & dance, and cultural activities. One",
                "can join and experience the true essence of Rajasthan",
                "at Fort in Rajasthan Village.",
              ]}
            />
          </p>
        </Reveal>

        <Reveal delay={120} className="lg:flex-1">
          <img src="/images/legacy/3.webp" alt="Fort in Rajasthan" loading="lazy" decoding="async" className="h-auto w-full object-contain" />
        </Reveal>
      </section>
    </main>
  );
}
