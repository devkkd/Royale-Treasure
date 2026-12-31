// "use client";

// import { Children, useEffect, useRef } from "react";

// /**
//  * Converts vertical scroll into a horizontal right-to-left slide.
//  * Scrolling UP on the first slide or DOWN on the last slide
//  * behaves like normal scroll (page moves naturally).
//  *
//  * smooth: lerp factor (0.04 = very smooth, 0.12 = snappier)
//  */
// export default function HorizontalScroller({ children, smooth = 0.07 }) {
//   const slides = Children.toArray(children);
//   const count  = slides.length;

//   const wrapRef   = useRef(null);
//   const trackRef  = useRef(null);
//   const slideRefs = useRef([]);
//   const stateRef  = useRef({ target: 0, current: 0 });

//   useEffect(() => {
//     const wrap  = wrapRef.current;
//     const track = trackRef.current;
//     if (!wrap || !track) return;

//     let raf;

//     /* ── measure scroll progress ── */
//     const measure = () => {
//       const scrollable = wrap.offsetHeight - window.innerHeight;
//       if (scrollable <= 0) return;

//       const top = wrap.getBoundingClientRect().top;
//       // p: 0 = first slide fully visible, 1 = last slide fully visible
//       const p = Math.min(Math.max(-top / scrollable, 0), 1);
//       stateRef.current.target = p * (count - 1);
//     };

//     /* ── rAF loop: lerp current → target ── */
//     const tick = () => {
//       const s    = stateRef.current;
//       const diff = s.target - s.current;

//       if (Math.abs(diff) > 0.0003) {
//         s.current += diff * smooth;
//       } else {
//         s.current = s.target;
//       }

//       // move the whole track horizontally
//       track.style.transform = `translate3d(${(-s.current * 100) / count}%, 0, 0)`;

//       // expose --o on every slide so Px parallax works
//       slideRefs.current.forEach((el, i) => {
//         if (el) el.style.setProperty("--o", (i - s.current).toFixed(4));
//       });

//       raf = requestAnimationFrame(tick);
//     };

//     // initialise without a jump
//     measure();
//     stateRef.current.current = stateRef.current.target;
//     raf = requestAnimationFrame(tick);

//     window.addEventListener("scroll", measure, { passive: true });
//     window.addEventListener("resize", measure);

//     return () => {
//       cancelAnimationFrame(raf);
//       window.removeEventListener("scroll", measure);
//       window.removeEventListener("resize", measure);
//     };
//   }, [count, smooth]);

//   return (
//     /*
//       Total height = slides × 100vh
//       → gives enough scroll room for all slides in both directions.
//     */
//     <div
//       ref={wrapRef}
//       className="relative"
//       style={{ height: `${count * 100}svh` }}
//     >
//       {/* sticky viewport — pinned while user scrolls through the scroller */}
//       <div className="sticky top-0 h-[100svh] overflow-clip">
//         {/* horizontal track — shifted left/right by transform */}
//         <div
//           ref={trackRef}
//           className="flex h-full"
//           style={{ width: `${count * 100}%`, willChange: "transform" }}
//         >
//           {slides.map((slide, i) => (
//             <div
//               key={i}
//               ref={(el) => (slideRefs.current[i] = el)}
//               className="relative h-full shrink-0 overflow-hidden"
//               style={{ width: `${100 / count}%` }}
//             >
//               {slide}
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }


"use client";

import { Children, cloneElement, useEffect, useRef, useState } from "react";
// Jitna kam, utna zyada "buttery" (aur thoda late). 6–12 achha range hai.
const SMOOTHNESS = 8;

export default function HorizontalScroller({ children }) {
  const wrapRef = useRef(null);
  const stickyRef = useRef(null);
  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const slides = Children.toArray(children);
  const count = slides.length;
  // mobile par slides upar-neeche rehti hain, isliye wahan SlideNav hidden
  const [vertical, setVertical] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const update = () => setVertical(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let current = 0;
    let target = 0;
    let last = 0;

    // scroll position -> slide progress (0 ... count - 1)
    const readTarget = () => {
      const distance = wrapRef.current.offsetHeight - stickyRef.current.offsetHeight;
      const scrolled = -wrapRef.current.getBoundingClientRect().top;
      const ratio = distance > 0 ? Math.min(Math.max(scrolled / distance, 0), 1) : 0;
      return ratio * (count - 1);
    };

    const paint = () => {
      trackRef.current.style.transform = `translate3d(${-current * 100}%, 0, 0)`;
      slideRefs.current.forEach((el, i) => {
        if (el) el.style.setProperty("--o", (i - current).toFixed(4));
      });
    };

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const ease = reduced.matches ? 1 : 1 - Math.exp(-SMOOTHNESS * dt);
      current += (target - current) * ease;

      if (Math.abs(target - current) < 0.0005) {
        current = target;
        raf = 0;
      } else {
        raf = requestAnimationFrame(tick);
      }
      paint();
    };

    const onScroll = () => {
      if (!desktop.matches) return;
      target = readTarget();
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    // load / resize par bina animation ke sahi jagah set karo
    const reset = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (desktop.matches) {
        current = target = readTarget();
        paint();
      } else {
        trackRef.current.style.transform = "";
        slideRefs.current.forEach((el) => el?.style.setProperty("--o", "0"));
      }
    };

    reset();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", reset);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", reset);
    };
  }, [count]);

  return (
    <div
      ref={wrapRef}
      className="relative w-full lg:h-[calc(var(--n)*100svh)]"
      style={{ "--n": count }}
    >
      <div ref={stickyRef} className="lg:sticky lg:top-0 lg:h-[100svh] lg:overflow-hidden">
        <div ref={trackRef} className="lg:flex lg:h-full lg:will-change-transform">
          {slides.map((slide, i) => (
            <div
              key={i}
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              className="relative w-full lg:h-full lg:shrink-0"
            >
              {cloneElement(slide, { vertical })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}