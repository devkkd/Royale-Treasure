"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Reveal from "./Reveal";

const T = "font-['Times_New_Roman']";

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function BlogCard({ blog }) {
  const image = blog.coverImage || blog.images?.[0] || "/images/products/1.webp";
  const dateLabel = formatDate(blog.publishedAt || blog.createdAt);

  return (
    <Link href={`/blog/${blog.slug}`} className="group block h-full">
      <article className="flex h-full flex-col border-b border-[#E8CFCB] pb-6">
        <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6EAE8]">
          <img
            src={image}
            alt={blog.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] uppercase tracking-[0.12em] text-[#B5651D]">
          <span className={T}>{blog.category || "Heritage Journal"}</span>
          {dateLabel && (
            <>
              <span>·</span>
              <span className={T}>{dateLabel}</span>
            </>
          )}
          {blog.readTime && (
            <>
              <span>·</span>
              <span className={T}>{blog.readTime}</span>
            </>
          )}
        </div>

        <h3
          className={`${T} mt-2.5 text-[clamp(18px,1.45vw,23px)] font-normal leading-[1.35] text-[#2b2b2b] transition-colors group-hover:text-[#651A1A]`}
        >
          {blog.title}
        </h3>

        {blog.excerpt && (
          <p className={`${T} mt-2.5 line-clamp-3 flex-1 text-[clamp(13px,0.98vw,15px)] leading-[1.65] text-[#4a4a4a]`}>
            {blog.excerpt}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between text-[12px] uppercase tracking-[0.12em] text-[#651A1A]">
          <span className={`${T} font-bold`}>Read Story</span>
          <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </div>
      </article>
    </Link>
  );
}

export default function BlogListPage({ initialBlogs = [] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = useMemo(() => {
    const cats = [...new Set(initialBlogs.map((b) => b.category).filter(Boolean))];
    return ["All", ...cats];
  }, [initialBlogs]);

  const filteredBlogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialBlogs.filter((b) => {
      const matchesCat =
        selectedCategory === "All" ||
        (b.category || "").toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !q ||
        (b.title || "").toLowerCase().includes(q) ||
        (b.excerpt || "").toLowerCase().includes(q) ||
        (b.category || "").toLowerCase().includes(q) ||
        (Array.isArray(b.tags) && b.tags.some((t) => t.toLowerCase().includes(q)));
      return matchesCat && matchesSearch;
    });
  }, [initialBlogs, selectedCategory, searchQuery]);

  const featuredBlog =
    selectedCategory === "All" && !searchQuery.trim() && filteredBlogs.length > 0
      ? filteredBlogs.find((b) => b.featured) || filteredBlogs[0]
      : null;

  const gridBlogs = featuredBlog
    ? filteredBlogs.filter((b) => b.slug !== featuredBlog.slug)
    : filteredBlogs;

  return (
    <main className="relative w-full overflow-hidden pb-16 pt-24 lg:pb-[7vw] lg:pt-[11vw]">
      {/* Intro */}
      <section className="px-6 text-center">
        <Reveal>
          <p className={`${T} text-[clamp(11px,1.4vw,20px)] font-bold uppercase tracking-[0.14em] text-[#651A1A]`}>
            The Royal Journal
          </p>
        </Reveal>

        <Reveal delay={80}>
          <h1
            className={`${T} mt-3 text-[clamp(24px,2.9vw,46px)] font-normal leading-[1.25] text-[#B5651D] lg:mt-[1.6vw]`}
          >
            Stories of Heritage, Craft &amp; Timeless Spaces
          </h1>
        </Reveal>

        <Reveal delay={160}>
          <p
            className={`${T} mx-auto mt-4 max-w-[740px] text-[clamp(13px,1.18vw,18px)] leading-[1.7] text-[#2b2b2b] lg:mt-[1.4vw]`}
          >
            Notes from our Jaipur atelier on architectural restoration, rare antique curation,
            historic hospitality spaces, and preserving artistry meant to endure across generations.
          </p>
        </Reveal>
      </section>

      {/* Filters & Search */}
      <section className="mx-auto mt-10 max-w-[1320px] px-6 lg:mt-[3.5vw]">
        <div className="flex flex-col justify-between gap-4 border-y border-[#E8CFCB] py-4 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`${T} px-3.5 py-1.5 text-xs uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? "bg-[#651A1A] text-white"
                      : "border border-[#E8CFCB] text-[#2b2b2b] hover:border-[#651A1A] hover:text-[#651A1A]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="w-full md:w-64">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search articles..."
              aria-label="Search blog articles"
              className={`${T} w-full border border-[#E8CFCB] bg-white/70 px-3.5 py-2 text-sm text-[#2b2b2b] placeholder:text-[#2b2b2b]/50 focus:border-[#651A1A] focus:outline-none`}
            />
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto mt-10 max-w-[1320px] px-6 lg:mt-[3.5vw]">
        {filteredBlogs.length === 0 ? (
          <div className="border-b border-[#E8CFCB] py-16 text-center">
            <p className={`${T} text-lg text-[#2b2b2b]`}>
              No stories found matching your filter.
            </p>
            {(selectedCategory !== "All" || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearchQuery("");
                }}
                className={`${T} mt-4 border border-[#651A1A] px-5 py-2 text-xs uppercase tracking-[0.12em] text-[#651A1A] transition hover:bg-[#651A1A] hover:text-white`}
              >
                Show All Stories
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Featured Story */}
            {featuredBlog && (
              <Reveal>
                <Link
                  href={`/blog/${featuredBlog.slug}`}
                  className="group mb-12 grid grid-cols-1 items-center gap-8 border-b border-[#E8CFCB] pb-12 lg:grid-cols-12"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#F6EAE8] lg:col-span-7">
                    <img
                      src={featuredBlog.coverImage || featuredBlog.images?.[0] || "/images/products/2.webp"}
                      alt={featuredBlog.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                  </div>

                  <div className="lg:col-span-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#B5651D]">
                      <span className={`${T} font-bold text-[#651A1A]`}>Featured Story</span>
                      <span>·</span>
                      <span className={T}>{featuredBlog.category || "Heritage Journal"}</span>
                    </div>

                    <h2
                      className={`${T} mt-3 text-[clamp(22px,2.2vw,34px)] font-normal leading-[1.3] text-[#2b2b2b] transition-colors group-hover:text-[#651A1A]`}
                    >
                      {featuredBlog.title}
                    </h2>

                    {featuredBlog.excerpt && (
                      <p className={`${T} mt-4 text-[clamp(14px,1.1vw,17px)] leading-[1.7] text-[#4a4a4a]`}>
                        {featuredBlog.excerpt}
                      </p>
                    )}

                    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.1em] text-[#2b2b2b]/70">
                      <span className={T}>{featuredBlog.author || "Royale Treasure"}</span>
                      <span>·</span>
                      <span className={T}>{formatDate(featuredBlog.publishedAt || featuredBlog.createdAt)}</span>
                      {featuredBlog.readTime && (
                        <>
                          <span>·</span>
                          <span className={T}>{featuredBlog.readTime}</span>
                        </>
                      )}
                    </div>

                    <span
                      className={`${T} mt-6 inline-flex items-center gap-2 bg-[#651A1A] px-5 py-2.5 text-xs uppercase tracking-[0.12em] text-white transition-colors group-hover:bg-[#4d1313]`}
                    >
                      Read Full Article →
                    </span>
                  </div>
                </Link>
              </Reveal>
            )}

            {/* Articles Grid */}
            {gridBlogs.length > 0 && (
              <div className="grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {gridBlogs.map((blog, idx) => (
                  <Reveal key={blog.slug} delay={Math.min(idx * 60, 240)}>
                    <BlogCard blog={blog} />
                  </Reveal>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
