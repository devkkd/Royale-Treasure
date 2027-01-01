"use client";

import Reveal from "@/components/Reveal";

// ─── Type styles (measured from the Figma screens) ───────────────────────────
const T = "font-['Times_New_Roman']";
const MAROON = "text-[#651A1A]";
const ORANGE = "text-[#B5651D]";
const LINE = "border-[#2b2b2b]/25"; // thin grey lines

// small body text (paragraphs, descriptions)
const body = `${T} text-[clamp(11.2px,1.1vw,16.2px)] leading-[1.6] text-[#2b2b2b]`;
// bold small caps label  ("PROFILE AND PHILOSOPHY")
const eyebrow = `${T} text-[clamp(10.5px,1.29vw,19.8px)] font-bold uppercase leading-[1.6] text-[#2b2b2b]`;
// big centered section headings ("HERITAGE & ARCHITECTURE HIGHLIGHTS")
const sectionH = `${T} text-center text-[clamp(16.7px,2.38vw,39.6px)] font-normal uppercase leading-[1.3] ${MAROON}`;
// bold maroon caps headings inside rows ("SPIRITUAL HERITAGE SITE,")
const hd = `${T} text-[clamp(11.2px,1.53vw,24.3px)] font-bold uppercase leading-[1.9] ${MAROON}`;
// bold maroon centered card / column titles
const cardTitle = `${T} text-[clamp(12.1px,1.71vw,27px)] font-bold leading-[1.6] ${MAROON}`;

// ─── Data ─────────────────────────────────────────────────────────────────────
const columns = [
  {
    title: "Project Execution",
    text: "End-to-end design and delivery of luxury interior and heritage projects, merging historic craftsmanship with modern utility.",
  },
  {
    title: "Strategic Leadership",
    text: "Over 15 years of specialized expertise directing creative operations for traditional art, heritage sites, and architecture.",
  },
  {
    title: "Bespoke Installations",
    text: "Conceptualization of tailored, heritage inspired design experiences and curated installations for cultural institutions.",
  },
];

const diplomacy = [
  {
    title: "“Jaipur Heritage Showcase”, Paris",
    text: "Conceptualized and curated an exhibition at Galeries Lafayette highlighting Jaipur’s architecture, textiles, and decorative arts for the launch of Boucheron’s ‘Jaipur’ fragrance.",
  },
  {
    title: "Lille3000 Cultural Festival, France",
    text: "Represented India’s artistic and cultural heritage at Bonsbuyers de Lille.",
  },
  {
    title: "Guest of Honour & Cultural Ambassador",
    text: "Advanced bilateral ties by promoting Indian artistry at art and cultural festivals across France, including Orléans, Rennes, Bordeaux, Angers, Lille, and Cannes.",
  },
  {
    title: "UNESCO Headquarters, Paris",
    text: "Performed Indian Classical Music to further international cultural exchange initiatives.",
  },
  {
    title: "Cross - Cultural Partnerships",
    text: "Established collaborative initiatives with premier French galleries and cultural institutions to promote Indian arts.",
  },
  {
    title: "In Conversation with French media",
    text: "Orléans International Festival France.",
  },
];

const outreach = [
  {
    title: "Educational Outreach",
    text: "Implemented community development and heritage education programs at Bijoliya Fort and Malkash.",
  },
  {
    title: "NGO Collaborations",
    text: "Partnered on philanthropic initiatives with international organizations, including Secours Populaire Français and the Khushi Organisation in Lille, France.",
  },
  {
    title: "Environmental Conservation",
    text: "Led sustainability initiatives, including organizing tree plantation drives at Kunati Mai Onan, Jawai Bandh, aligning heritage preservation efforts with environmental stewardship.",
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// PAGE
// ═══════════════════════════════════════════════════════════════════════════════
export default function HeritageCuratorPage() {
  return (
    // top padding = height of the fixed header (Header sets --header-h; fallbacks match your header)
    <main className="relative w-full overflow-hidden pb-14 pt-[calc(var(--header-h,105px)+1.5rem)] lg:pb-[5.1vw] lg:pt-[calc(var(--header-h,150px)+2vw)]">
      {/* ───────────────── 1. Name + role ───────────────── */}
      <section className="px-6 text-center">
        <Reveal>
          <h1
            className={`${T} text-[clamp(22.3px,3.46vw,57.6px)] font-normal uppercase leading-[1.35] ${MAROON} lg:leading-[1.62]`}
          >
            Padmini Kumari
            <br />
            (Saubhagya Shree / सौभाग्य श्री)
          </h1>
        </Reveal>

        <Reveal delay={80}>
          <p className={`${T} mt-3 text-[clamp(13px,2.07vw,34.2px)] font-bold leading-[1.3] ${ORANGE} lg:mt-[2.38vw]`}>
            Heritage &amp; Art Curator | Entrepreneur | Interior Designer
          </p>
        </Reveal>
      </section>

      {/* ───────────────── 2. Profile + portrait ───────────────── */}
      <section className="relative mt-10 flex flex-col px-6 lg:mt-[5.02vw] lg:block lg:min-h-[52.7vw] lg:px-0">
        {/* text */}
        <div className="lg:w-[58vw] lg:pl-[5.4vw]">
          <Reveal>
            <p className={eyebrow}>Profile and Philosophy</p>

            <h2
              className={`${T} mt-2 text-[clamp(16.7px,2.16vw,36px)] font-bold uppercase leading-[0.5] ${MAROON} lg:mt-[2.21vw]`}
            >
              Leadership and Legacy
            </h2>

            <p className={`${body} mt-3 lg:mt-[2.29vw] lg:max-w-[53vw]`}>
              <strong>Padmini Shri Kumari</strong> is an entrepreneur, interior designer, and art and heritage curator
              focused on the preservation of India’s artistic and cultural legacy. With over twenty-five years of
              experience, she specializes in the conceptualization and execution of heritage exhibitions, cultural
              installations, and luxury interiors. Her methodology integrates historical architectural frameworks with
              contemporary design parameters, emphasizing authentic traditional craftsmanship and historical
              preservation.
            </p>
          </Reveal>

          <Reveal delay={80}>
            <h3
              className={`${T} mt-8 text-[clamp(13px,1.67vw,27px)] font-bold uppercase leading-[0.5] ${MAROON} lg:mt-[2.89vw]`}
            >
              Creative Leadership &amp; Core Platforms
            </h3>

            <div className="mt-4 lg:mt-[3.65vw] lg:max-w-[51vw]">
              <p className={`${T} text-[clamp(11.2px,1.22vw,18.9px)] font-bold leading-[1.5] text-[#2b2b2b]`}>
                Founder &amp; Creative Director, Royale Treasure:
              </p>
              <p className={body}>
                Directs a multidisciplinary practice dedicated to the conservation, restoration, and architectural
                revival of historical assets.
              </p>
            </div>

            <div className="mt-5 lg:mt-[4.76vw] lg:max-w-[51vw]">
              <p className={`${T} text-[clamp(11.2px,1.22vw,18.9px)] font-bold leading-[1.5] text-[#2b2b2b]`}>
                Artistic &amp; Creative Director, Mahal Malkash:
              </p>
              <p className={body}>
                Leads a creative platform focused on art, design, and heritage. The organization operates as an
                artistic and curatorial maison that interprets history through research, restoration, and
                collaborative design projects.
              </p>
            </div>
          </Reveal>
        </div>

        {/* portrait (right) */}
        <Reveal
          delay={120}
          className="mx-auto flex w-[70%] flex-col items-center text-center lg:absolute lg:left-[67.9vw] lg:top-[0.7vw] lg:mx-0 lg:mt-0 lg:w-[27.8vw]"
        >
          <img src="/images/curator-portrait.webp" alt="Padmini Kumari" decoding="async" className="h-auto w-full object-contain" />
          <p
            className={`font-['Cedarville_Cursive'] mt-3 text-[clamp(10.5px,1.48vw,23.4px)] leading-[1.35] ${ORANGE} lg:mt-[0.72vw]`}
          >
            Padmini Kumari
            <br />
            (Saubhagya Shree)
          </p>
        </Reveal>
      </section>

      {/* ───────────────── 3. Three pillars ───────────────── */}
      <Reveal className="lg:ml-[3.1vw] lg:mr-[2.6vw]">
        <section className="grid grid-cols-1 lg:grid-cols-3">
          {columns.map((c, i) => (
            <div
              key={c.title}
              className={`px-6 py-6 text-center lg:min-h-[9.78vw] lg:px-[4.6vw] lg:py-[0.68vw] ${
                i > 0 ? `border-t lg:border-l lg:border-t-0 ${LINE}` : ""
              }`}
            >
              <h3 className={cardTitle}>{c.title}</h3>
              <p className={`${body} mt-2 lg:mt-[1.44vw]`}>{c.text}</p>
            </div>
          ))}
        </section>
      </Reveal>

      {/* ───────────────── 4. Heritage & Architecture highlights ───────────────── */}
      <section className="mt-10 lg:mt-[7.22vw]">
        <Reveal>
          <h2 className={`${sectionH} px-6`}>Heritage &amp; Architecture Highlights</h2>
        </Reveal>

        {/* Jawai Bandh + Fateh Bilas (image left, text right) */}
        <div className="mt-8 grid grid-cols-1 items-start gap-6 px-6 lg:mt-[5.02vw] lg:grid-cols-[45vw_1fr] lg:gap-x-[6.9vw] lg:px-0 lg:pl-[7vw]">
          <Reveal>
            <img src="/images/jawai.webp" alt="Jawai Bandh spiritual site" loading="lazy" decoding="async" className="h-auto w-full object-contain" />
          </Reveal>

          <Reveal delay={120} className="lg:max-w-[30.7vw] lg:pt-[1.36vw]">
            <h3 className={hd}>
              Spiritual Heritage Site,
              <br className="hidden lg:block" /> Jawai Bandh
            </h3>
            <p className={`${T} mt-1 text-[clamp(11.2px,1.12vw,16.2px)] leading-[1.58] text-[#2b2b2b] lg:mt-[0.59vw]`}>
              Directed the conservation, restoration, and redesign of a 150-year-old historic spiritual site. Executed
              authentic restoration techniques to preserve its historic character while enhancing its structural and
              cultural viability.
            </p>

            <h3 className={`${hd} mt-5 lg:mt-[2.38vw]`}>Fateh Bilas Palace, Khetri</h3>
            <p className={`${T} mt-1 text-[clamp(11.2px,1.12vw,16.2px)] leading-[1.58] text-[#2b2b2b] lg:mt-[0.59vw]`}>
              Led the heritage conservation and restoration of the Rama Krishna Mission Vivekanand Smriti Mandir in
              Rajasthan.
            </p>
          </Reveal>
        </div>

        {/* Commercial & wildlife hospitality (text left, image right) */}
        <div className="mt-10 grid grid-cols-1 items-center gap-6 px-6 lg:mt-[6.46vw] lg:grid-cols-[40.3vw_53.5vw] lg:gap-0 lg:px-0 lg:pl-[5.9vw]">
          <Reveal className="lg:max-w-[36.4vw]">
            <h3 className={`${T} text-[clamp(12.1px,1.94vw,30.6px)] font-bold uppercase leading-[1.55] ${MAROON}`}>
              Commercial &amp; Wildlife
              <br className="hidden lg:block" /> Hospitality
            </h3>
            <p className={`${T} mt-3 text-[clamp(11.2px,1.12vw,16.2px)] leading-[1.58] text-[#2b2b2b] lg:mt-[1.36vw]`}>
              Designed heritage-inspired interiors for elite wildlife and safari developments, integrating indigenous
              art and regional craftsmanship into environmentally sensitive frameworks.
            </p>
            <p className={`${T} mt-4 text-[clamp(11.2px,1.12vw,16.2px)] leading-[1.58] text-[#2b2b2b] lg:mt-[1.7vw]`}>
              Managed large-scale curation for major commercial entities, including Mumbai Airport and Kingdom of
              Dreams.
            </p>
          </Reveal>

          <Reveal delay={120}>
            <img src="/images/curator-commercial.webp" alt="Commercial and wildlife hospitality" loading="lazy" decoding="async" className="h-auto w-full object-contain" />
          </Reveal>
        </div>
      </section>

      {/* ───────────────── 5. Heritage & Cultural Partnerships ───────────────── */}
      <section className="mt-10 lg:mt-[7.22vw]">
        <Reveal>
          <h2 className={`${sectionH} px-6`}>Heritage &amp; Cultural Partnerships</h2>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-10 px-6 lg:mt-[4.42vw] lg:grid-cols-[58.7vw_1fr] lg:gap-0 lg:px-0 lg:pl-[1.2vw]">
          {/* Jaipur Literature Festival */}
          <Reveal>
            <img src="/images/curator-jlf.webp" alt="Jaipur Literature Festival" loading="lazy" decoding="async" className="h-auto w-full object-contain lg:w-[45.8vw]" />
            <div className="mt-3 lg:mt-[3.57vw] lg:max-w-[43.5vw] lg:pl-[4.7vw]">
              <h3 className={hd}>Jaipur Literature Festival</h3>
              <p className={`${T} mt-1 text-[clamp(11.2px,1.12vw,16.2px)] leading-[1.58] text-[#2b2b2b] lg:mt-[1.36vw]`}>
                Served as the official décor partner, designing bespoke heritage art backdrops for literary sessions and
                curated interiors for speakers.
              </p>
            </div>
          </Reveal>

          {/* Jaigarh Heritage Festival */}
          <Reveal delay={120}>
            <img src="/images/curator-jaigarh.webp" alt="Jaigarh Heritage Festival" loading="lazy" decoding="async" className="h-auto w-full object-contain" />
            <div className="mt-3 px-0 lg:mt-[3.57vw] lg:max-w-[36vw] lg:pl-[3.8vw]">
              <h3 className={hd}>Jaigarh Heritage Festival</h3>
              <p className={`${T} mt-1 text-[clamp(11.2px,1.12vw,16.2px)] leading-[1.58] text-[#2b2b2b] lg:mt-[1.36vw]`}>
                Appointed as décor partner to furnish the historical Jaigarh fort with authentic artistic heritage
                elements.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────────────── 6. Global Exhibitions & Cultural Diplomacy ───────────────── */}
      <section className="mt-10 lg:mt-[7.22vw]">
        <Reveal>
          <h2 className={`${sectionH} px-6`}>Global Exhibitions &amp; Cultural Diplomacy</h2>
        </Reveal>

        {/* two watercolors */}
        <div className="mt-8 grid grid-cols-1 items-center gap-6 px-6 lg:mt-[1.19vw] lg:grid-cols-[29.9vw_1fr] lg:gap-x-[7.1vw] lg:px-0 lg:pl-[0.7vw]">
          <Reveal>
            <img src="/images/curator-paris-left.webp" alt="" loading="lazy" decoding="async" className="mx-auto h-auto w-[70%] object-contain lg:w-full" />
          </Reveal>
          <Reveal delay={120}>
            <img src="/images/curator-paris-right.webp" alt="Exhibition in France" loading="lazy" decoding="async" className="h-auto w-full object-contain" />
          </Reveal>
        </div>

        {/* 3 x 2 table (a cell turns pink on hover) */}
        <Reveal className="mt-10 px-6 lg:mt-[4.59vw] lg:ml-[4.7vw] lg:mr-[4.9vw] lg:px-0">
          <div className="grid grid-cols-1 border border-[#2b2b2b]/20 lg:grid-cols-3">
            {diplomacy.map((d, i) => (
              <div
                key={d.title}
                className={`border-[#2b2b2b]/20 px-5 py-5 text-center transition-colors duration-300 hover:bg-[#FBE2DF] lg:min-h-[15.64vw] lg:px-[1.9vw] lg:py-[1.7vw] lg:[&:nth-child(n+4)]:border-t lg:[&:not(:nth-child(3n+1))]:border-l ${
                  i > 0 ? "border-t lg:border-t-0" : ""
                }`}
              >
                <h3 className={`${T} text-[clamp(11.6px,1.71vw,27px)] font-bold leading-[1.57] ${MAROON}`}>{d.title}</h3>
                <p className={`${T} mt-2 text-[clamp(10.7px,1.08vw,16.2px)] leading-[1.6] text-[#2b2b2b] lg:mt-[1.19vw]`}>
                  {d.text}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Project 01 / Project 02 */}
        <div className="mt-10 grid grid-cols-1 gap-10 px-6 lg:mt-[5.95vw] lg:grid-cols-[50.6vw_1fr] lg:gap-0 lg:px-0 lg:pl-[6.6vw]">
          <Reveal className="flex items-center gap-4 lg:gap-[5.2vw]">
            <img src="/images/curator-jali.webp" alt="Timeless jali" loading="lazy" decoding="async" className="h-auto w-[40%] shrink-0 object-contain lg:w-[23.5vw]" />
            <div>
              <p className={`${T} text-[clamp(12.1px,1.71vw,27px)] font-bold leading-[1.5] ${MAROON}`}>Project 01</p>
              <p className={`${T} mt-1 text-[clamp(11.2px,1.4vw,21.6px)] font-bold leading-[1.5] text-[#2b2b2b] lg:mt-[1.1vw]`}>
                The Art of Timeless Jali
              </p>
              <p className={`${T} text-[clamp(10.7px,1.26vw,18.9px)] leading-[1.55] text-[#2b2b2b]`}>
                Celebrating India’s
                <br className="hidden lg:block" /> Intricate Lattice Heritage
              </p>
            </div>
          </Reveal>

          <Reveal delay={120} className="flex items-center gap-4 lg:gap-[4.7vw]">
            <img src="/images/curator-doors.webp" alt="Carved wooden doors" loading="lazy" decoding="async" className="h-auto w-[25%] shrink-0 object-contain lg:w-[13.4vw]" />
            <div>
              <p className={`${T} text-[clamp(12.1px,1.71vw,27px)] font-bold leading-[1.5] ${MAROON}`}>Project 02</p>
              <p className={`${T} mt-1 text-[clamp(11.2px,1.4vw,21.6px)] font-bold leading-[1.5] text-[#2b2b2b] lg:mt-[1.1vw]`}>
                Poetry Carved in Wood
              </p>
              <p className={`${T} text-[clamp(10.7px,1.26vw,18.9px)] leading-[1.55] text-[#2b2b2b]`}>
                काष्ठ में कविता | Where
                <br className="hidden lg:block" /> Wood Becomes Art
              </p>
            </div>
          </Reveal>
        </div>

        {/* two more watercolors */}
        <div className="mt-10 grid grid-cols-1 items-center gap-6 px-6 lg:mt-[8.58vw] lg:grid-cols-[26vw_52.2vw] lg:gap-x-[13.4vw] lg:px-0 lg:pl-[5.2vw]">
          <Reveal>
            <img src="/images/curator-pink-room.webp" alt="Royale Treasure pink room" loading="lazy" decoding="async" className="mx-auto h-auto w-[70%] object-contain lg:w-full" />
          </Reveal>
          <Reveal delay={120}>
            <img src="/images/curator-amitabh.webp" alt="Sir Amitabh Bachchan at Diggi Palace" loading="lazy" decoding="async" className="h-auto w-full object-contain" />
          </Reveal>
        </div>

        {/* Educational Outreach | NGO Collaborations | Environmental Conservation */}
        <Reveal className="mt-10 lg:mt-[10.96vw] lg:ml-[4.7vw] lg:mr-[4.9vw]">
          <div className="grid grid-cols-1 lg:grid-cols-[155fr_118fr_111fr]">
            {outreach.map((o, i) => (
              <div
                key={o.title}
                className={`px-6 py-5 text-center lg:px-[1.9vw] lg:pb-[0.85vw] lg:pt-[1.61vw] ${
                  i > 0 ? `border-t lg:border-l lg:border-t-0 ${LINE}` : ""
                }`}
              >
                <h3 className={cardTitle}>{o.title}</h3>
                <p className={`${T} mt-2 text-[clamp(10.7px,1.08vw,16.2px)] leading-[1.6] text-[#2b2b2b] lg:mt-[1.02vw]`}>
                  {o.text}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
    </main>
  );
}
