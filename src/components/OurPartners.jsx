// ─── Partner Names ────────────────────────────────────────────────────────────
const partners = [
  "The Aranya Nature Retreat, Ranthambore",
  "The Johri, Jaipur",
  "Biscopwali, Mumbai",
  "Chokhi Dhani, Jaipur",
  "Fairmont Jaipur",
  "Infinity Rann of Kutch",
  "Jaadu, London",
  "JSA, Hyderabad",
  "Kanha Earth Lodge",
  "Kalanjali Shop, Pune",
  "Khetri Palace, Ramakrishna Mission",
  "Kingdom of Dreams, Gurugram",
  "Kings Lodge, Bandhavgarh, Madhya Pradesh",
  "Castle Mandawa",
  "House Mandolai, Seychelles, East Africa",
  "Mumbai Airport, Terminal 2",
  "Pench Tree Lodge",
  "Rajmahal Palace, Jaipur",
  "Samode Hotels",
  "Stained Glass Lounge, Thane, Mumbai",
  "Ta Blu, Hotel Clarks Amer",
  "Tapri, Jaipur",
  "The Bagh, Ranthambore",
  "Tiger Lagoon Resort, Bandhavgarh",
  "Kanota Courtyard Saffron Stay",
  "Singh Vilas, Ranthambore",
  "Dev Villas, Ranthambore",
  "Cotton, Jaipur",
  "Spice Court, Jaipur",
  "Soma Shop, Jaipur",
  "Mandawa Haveli",
  "Infinity Kanha Wilderness",
  "Infinity Resorts, Bandhavgarh",
  "Infinity Resorts, Kaziranga",
  "Décor Partner – Jaipur Literature Festival (18 Years)",
  "Décor Partner – Jaigarh Heritage Festival (2 Years)",
];

const rowOne = partners.slice(0, 17);
const rowTwo = partners.slice(17);

function MarqueeRow({ items, direction = "left", duration = 90 }) {
  const trackClass =
    direction === "left" ? "rt-partners-track-left" : "rt-partners-track-right";

  return (
    <div className="rt-partners-marquee overflow-hidden py-3 max-md:py-2">
      <div
        className={`${trackClass} flex w-max items-center`}
        style={{ animationDuration: `${duration}s` }}
      >
        {[...items, ...items].map((name, i) => (
          <div
            key={`${name}-${i}`}
            aria-hidden={i >= items.length ? "true" : undefined}
            className="flex shrink-0 items-center"
          >
            <span className="whitespace-nowrap border border-[#2b2b2b]/25 px-[clamp(16px,1.8vw,28px)] py-[clamp(8px,0.85vw,13px)] font-['Times_New_Roman'] text-[clamp(13px,1.25vw,20px)] tracking-[0.02em] text-[#2b2b2b] transition-colors duration-300 hover:border-[#651A1A]/50 hover:text-[#651A1A]">
              {name}
            </span>
            <span
              aria-hidden="true"
              className="mx-[clamp(10px,1.2vw,18px)] text-[clamp(10px,0.8vw,13px)] text-[#B5651D]/70"
            >
              ◆
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────
export default function OurPartners({ duration = 110 }) {
  return (
    <section className="relative w-full overflow-hidden pb-[2.2vw] pt-[5vw] max-md:pb-4 max-md:pt-14">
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
        }
        .rt-partners-track-right {
          animation: rt-partners-right linear infinite;
          will-change: transform;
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
      <div className="px-[5%] text-center">
        <p className="font-['Times_New_Roman'] text-[clamp(9px,0.9vw,14px)] uppercase leading-[1.2] text-[#2b2b2b]">
          Associations
        </p>
        <h2 className="mt-[1.2vw] font-['Times_New_Roman'] text-[clamp(22px,2.65vw,44px)] font-normal uppercase leading-[1.2] text-[#651A1A]">
          Our PRESTIGEIOUS CLINTS
        </h2>
      </div>

      {/* ── Dual Marquee ── */}
      <div className="mt-[3.2vw] [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)] max-md:mt-6">
        <MarqueeRow items={rowOne} direction="left" duration={duration} />
        <MarqueeRow items={rowTwo} direction="right" duration={duration + 10} />
      </div>
    </section>
  );
}
