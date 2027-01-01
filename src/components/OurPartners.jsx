"use client";

// ─── Partner Names & Logos ────────────────────────────────────────────────────
const partners = [
  { name: "The Johri", logo: "/images/Brand Logos/02 The Johri Jaipur.png" },
  { name: "Chokhi Dhani", logo: "/images/Brand Logos/04 Chokhi Dhani Jaipur.png" },
  { name: "Fairmont", logo: "/images/Brand Logos/05 Fairmont Jaipur.png" },
  { name: "Infinity Rann", logo: "/images/Brand Logos/06 Infinity Rann of Kutch.png" },
  { name: "Kanha Lodge", logo: "/images/Brand Logos/09 Kanha Earth Lodge.png" },
  { name: "Kalanjali", logo: "/images/Brand Logos/10 Kalanjali.png" },
  { name: "Kings Lodge", logo: "/images/Brand Logos/13 Kings Lodge Bandhavgarh.png" },
  { name: "Castle Mandawa", logo: "/images/Brand Logos/14 Castle Mandawa.webp" },
  { name: "Pench Lodge", logo: "/images/Brand Logos/17 Pench Tree Lodge.png" },
  { name: "Rajmahal", logo: "/images/Brand Logos/18 Rajmahal Palace.png" },
  { name: "Samode", logo: "/images/Brand Logos/19 Samode Hotels.png" },
  { name: "Tapri", logo: "/images/Brand Logos/22 Tapri Jaipur.png" },
  { name: "The Bagh", logo: "/images/Brand Logos/23 The Bagh Ranthambore.png" },
  { name: "SaffronStays", logo: "/images/Brand Logos/25 SaffronStays Kanota.png" },
  { name: "Singhvilas", logo: "/images/Brand Logos/26 Singhvilas Ranthambore.png" },
  { name: "Dev Vilas", logo: "/images/Brand Logos/27 Dev Vilas Ranthambore.png" },
  { name: "Cottons", logo: "/images/Brand Logos/28 Cottons Jaipur.png" },
  { name: "Soma Shop", logo: "/images/Brand Logos/30 Soma Shop Jaipur.png" },
  { name: "Mandawa", logo: "/images/Brand Logos/31 Mandawa Haveli.png" },
  { name: "Infinity Kanha", logo: "/images/Brand Logos/32 Infinity Kanha Wilderness.png" },
  { name: "Infinity Resorts", logo: "/images/Brand Logos/33 Infinity Resorts Bandhavgarh.png" },
];

// ─── Logo Card Component ──────────────────────────────────────────────────────
function PartnerCard({ partner }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 md:px-6 flex-shrink-0">
      {/* Logo Container */}
      <div className="relative w-[80px] md:w-[100px] h-[80px] md:h-[100px] bg-white flex items-center justify-center  overflow-hidden hover:border-[#B5651D] transition-all duration-300">
        <img
          src={partner.logo}
          alt={partner.name}
          loading="lazy"
          decoding="async"
          className="max-w-[80%] max-h-[80%] object-contain"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
      </div>

      {/* Partner Name */}
      <p className="font-['Times_New_Roman'] text-[clamp(17px,0.80vw,16px)] font-medium text-center leading-[1.2] text-[#2b2b2b] whitespace-nowrap">
        {partner.name}
      </p>
    </div>
  );
}

// ─── Marquee Row Component ────────────────────────────────────────────────────
function MarqueeRow({ items, direction = "left", duration = 90 }) {
  const trackClass =
    direction === "left" ? "rt-partners-track-left" : "rt-partners-track-right";

  return (
    <div className="rt-partners-marquee overflow-hidden py-6 md:py-8">
      <div
        className={`${trackClass} flex w-max items-center gap-2 md:gap-4`}
        style={{ animationDuration: `${duration}s` }}
      >
        {/* Duplicate items for seamless loop */}
        {[...items, ...items].map((partner, i) => (
          <PartnerCard key={`${partner.name}-${i}`} partner={partner} />
        ))}
      </div>
    </div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────
export default function OurPartners() {
  return (
    <section className="relative w-full overflow-hidden py-[6vw] md:py-[8vw]">
      <style>{`
        @keyframes rt-partners-left {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
        @keyframes rt-partners-right {
          from { transform: translate3d(-50%, 0, 0); }
          to { transform: translate3d(0, 0, 0); }
        }
        .rt-partners-track-left {
          animation: rt-partners-left linear infinite;
          will-change: transform;
          backface-visibility: hidden;
        }
        .rt-partners-track-right {
          animation: rt-partners-right linear infinite;
          will-change: transform;
          backface-visibility: hidden;
        }
        .rt-partners-marquee:hover .rt-partners-track-left,
        .rt-partners-marquee:hover .rt-partners-track-right {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .rt-partners-track-left,
          .rt-partners-track-right {
            animation: none;
          }
        }
      `}</style>

      {/* ── Heading ── */}
      <div className="px-[5%] text-center mb-[2vw]">
        <p className="font-['Times_New_Roman'] text-[clamp(9px,0.9vw,14px)] uppercase leading-[1.2] text-[#2b2b2b]">
          Associations
        </p>
        <h2 className="mt-[0.8vw] font-['Times_New_Roman'] text-[clamp(28px,3vw,48px)] font-normal uppercase leading-[1.2] text-[#651A1A]">
          Our Prestigious Clients
        </h2>
      </div>

      {/* ── Marquee Rows ── */}
      <div className="[mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
        <MarqueeRow items={partners.slice(0, 11)} direction="left" duration={120} />
        <MarqueeRow items={partners.slice(11)} direction="right" duration={130} />
      </div>

      {/* ── Divider ── */}
      <div className="mt-[4vw] px-[5%]">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#E8CBC7] to-transparent" />
      </div>

      {/* ── Additional Partners ── */}
      <div className="mt-[4vw] px-[5%] text-center">
        <p className="font-['Times_New_Roman'] text-[clamp(10px,0.95vw,14px)] leading-[1.6] text-[#2b2b2b] max-w-[800px] mx-auto">
          Also worked with <strong>Kingdom of Dreams</strong>, <strong>Jaipur Literature Festival</strong> (18 Years),
          <strong> Jaigarh Heritage Festival</strong>, <strong>Mumbai Airport Terminal 2</strong>, and many more prestigious institutions.
        </p>
      </div>
    </section>
  );
}
