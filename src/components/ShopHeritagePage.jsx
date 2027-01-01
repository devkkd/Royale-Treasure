"use client";

import { Fragment, useState, useEffect, useCallback } from "react";
import Reveal from "./Reveal";
import ProductGrid from "./ProductGrid";

const T = "font-['Times_New_Roman']";

// Lines break like Figma on desktop (lg+) and flow naturally below that.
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

export default function ShopHeritagePage({
  initialProducts = [],
  isLoadingInitial = false,
}) {
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState(isLoadingInitial);
  const [error, setError] = useState("");

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products", {
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`Failed to load products (${res.status})`);
      }

      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      console.error("Error fetching products:", err);
      if (products.length === 0) {
        setError("Unable to load heritage collection right now.");
      }
    } finally {
      setLoading(false);
    }
  }, [products.length]);

  useEffect(() => {
    if (!isLoadingInitial && initialProducts.length > 0) {
      return;
    }

    let cancelled = false;
    fetch("/api/products", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load products (${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        setProducts(Array.isArray(data) ? data : []);
        setError("");
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Error fetching products:", err);
        setError("Unable to load heritage collection right now.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialProducts.length, isLoadingInitial]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    fetchProducts();
  };

  return (
    <main className="relative w-full overflow-hidden pb-16 pt-18 lg:pb-[8vw] lg:pt-[13vw]">
      {/* ───────────── Intro ───────────── */}
      <section className="px-6 text-center">
        <Reveal>
          <p className={`${T} text-[clamp(11px,1.53vw,22px)] font-bold uppercase leading-[1.4] text-[#651A1A]`}>
            Shop Heritage
          </p>
        </Reveal>

        <Reveal delay={80}>
          <h1
            className={`${T} mt-3 text-[clamp(20px,2.5vw,42px)] font-normal leading-[1.3] text-[#B5651D] lg:mt-[2.4vw]`}
          >
            Discover Heritage, Own a Piece of History
          </h1>
        </Reveal>

        <Reveal delay={160}>
          <p
            className={`${T} mx-auto mt-4 max-w-[640px] text-[clamp(11px,1.25vw,19px)] leading-[1.7] text-[#2b2b2b] lg:mt-[1.9vw] lg:max-w-none lg:whitespace-nowrap`}
          >
            <Lines
              lines={[
                "Explore Royale Treasure’s collection of extraordinary heritage pieces, each reflecting the artistry, craftsmanship, and stories of a bygone era.",
                "From timeless antiques to distinctive objects of cultural significance, discover pieces that bring history into the present and offer a lasting",
                "connection to the past.",
              ]}
            />
          </p>
        </Reveal>
      </section>

      {/* ───────────── Products ───────────── */}
      <section className="mt-10 px-4 sm:px-6 lg:mt-[5.2vw] lg:pl-[5.3%] lg:pr-[4.6%]">
        {loading ? (
          <div className="border-t border-[#E8CFCB] py-16 text-center">
            <p className={`${T} text-[clamp(13px,1.2vw,18px)] uppercase tracking-[0.08em] text-[#651A1A]`}>
              Loading Heritage Collection...
            </p>
          </div>
        ) : error ? (
          <div className="border-t border-[#E8CFCB] py-16 text-center">
            <p className={`${T} text-[clamp(13px,1.2vw,18px)] text-[#651A1A]`}>{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              className={`${T} mt-4 border border-[#651A1A] px-6 py-2 text-xs uppercase tracking-[0.1em] text-[#651A1A] transition hover:bg-[#651A1A] hover:text-white`}
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="border-t border-[#E8CFCB] py-16 text-center">
            <p className={`${T} text-[clamp(14px,1.3vw,20px)] text-[#2b2b2b]`}>
              No heritage pieces available at the moment.
            </p>
          </div>
        ) : (
          <Reveal delay={120}>
            <ProductGrid products={products} />
          </Reveal>
        )}
      </section>
    </main>
  );
}
