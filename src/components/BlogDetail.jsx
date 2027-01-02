import Link from "next/link";
import { BlogCard } from "./BlogListPage";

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

function renderContentBlocks(content = "") {
  const blocks = String(content)
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks.map((block, index) => {
    if (block.startsWith("### ")) {
      return (
        <h3
          key={index}
          className={`${T} mt-8 mb-3 text-[clamp(18px,1.5vw,24px)] font-bold text-[#651A1A]`}
        >
          {block.replace(/^###\s+/, "")}
        </h3>
      );
    }

    if (block.startsWith("## ") || block.startsWith("# ")) {
      return (
        <h2
          key={index}
          className={`${T} mt-10 mb-4 text-[clamp(21px,1.9vw,30px)] font-normal leading-[1.3] text-[#B5651D]`}
        >
          {block.replace(/^#+\s+/, "")}
        </h2>
      );
    }

    if (block.startsWith("> ")) {
      const quoteText = block
        .split("\n")
        .map((line) => line.replace(/^>\s?/, ""))
        .join(" ");
      return (
        <blockquote
          key={index}
          className={`${T} my-8 border-l-2 border-[#651A1A] bg-[#F6EAE8]/45 px-6 py-4 text-[clamp(16px,1.35vw,21px)] italic leading-[1.65] text-[#651A1A]`}
        >
          “{quoteText}”
        </blockquote>
      );
    }

    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const isBulletList = lines.length > 0 && lines.every((l) => l.startsWith("- ") || l.startsWith("* "));
    if (isBulletList) {
      return (
        <ul key={index} className={`${T} my-5 space-y-2.5 pl-5 text-[clamp(15px,1.15vw,18px)] leading-[1.75] text-[#2b2b2b]`}>
          {lines.map((line, li) => (
            <li key={li} className="list-disc marker:text-[#651A1A]">
              {line.replace(/^[-*]\s+/, "")}
            </li>
          ))}
        </ul>
      );
    }

    // Handle heading line attached to paragraph without blank line
    if (lines.length > 1 && (lines[0].startsWith("## ") || lines[0].startsWith("### "))) {
      const [headingLine, ...restLines] = lines;
      return (
        <div key={index}>
          <h2
            className={`${T} mt-10 mb-3 text-[clamp(20px,1.8vw,28px)] font-normal leading-[1.3] text-[#B5651D]`}
          >
            {headingLine.replace(/^#+\s+/, "")}
          </h2>
          <p className={`${T} text-[clamp(15px,1.15vw,18px)] leading-[1.8] text-[#2b2b2b]`}>
            {restLines.join(" ")}
          </p>
        </div>
      );
    }

    return (
      <p
        key={index}
        className={`${T} mt-5 first:mt-0 text-[clamp(15px,1.15vw,18px)] leading-[1.8] text-[#2b2b2b]`}
      >
        {block}
      </p>
    );
  });
}

export default function BlogDetail({ blog, related = [] }) {
  const coverImage = blog.coverImage || blog.images?.[0] || "/images/products/1.webp";
  const dateLabel = formatDate(blog.publishedAt || blog.createdAt);
  const tags = Array.isArray(blog.tags) ? blog.tags.filter(Boolean) : [];

  return (
    <main className="relative w-full overflow-hidden pb-16 pt-24 lg:pb-[7vw] lg:pt-[10.5vw]">
      <article className="mx-auto max-w-[960px] px-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className={`${T} text-xs uppercase tracking-[0.12em] text-[#2b2b2b]/70`}>
          <Link href="/" className="transition-colors hover:text-[#651A1A]">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link href="/blog" className="transition-colors hover:text-[#651A1A]">
            Blog
          </Link>
          <span className="mx-2">/</span>
          <span className="text-[#651A1A]">{blog.category || "Heritage Journal"}</span>
        </nav>

        {/* Header */}
        <header className="mt-6 border-b border-[#E8CFCB] pb-8">
          <p className={`${T} text-xs font-bold uppercase tracking-[0.14em] text-[#651A1A]`}>
            {blog.category || "Heritage Journal"}
          </p>

          <h1 className={`${T} mt-3 text-[clamp(26px,3.1vw,48px)] font-normal leading-[1.2] text-[#2b2b2b]`}>
            {blog.title}
          </h1>

          {blog.excerpt && (
            <p className={`${T} mt-4 text-[clamp(15px,1.25vw,20px)] leading-[1.65] text-[#B5651D]`}>
              {blog.excerpt}
            </p>
          )}

          <div className={`${T} mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.12em] text-[#2b2b2b]/75`}>
            <span>By {blog.author || "Royale Treasure"}</span>
            {dateLabel && (
              <>
                <span>·</span>
                <time dateTime={blog.publishedAt || blog.createdAt}>{dateLabel}</time>
              </>
            )}
            {blog.readTime && (
              <>
                <span>·</span>
                <span>{blog.readTime}</span>
              </>
            )}
          </div>
        </header>

        {/* Cover Image */}
        {coverImage && (
          <div className="my-8 aspect-[16/9] w-full overflow-hidden bg-[#F6EAE8]">
            <img
              src={coverImage}
              alt={blog.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {/* Article Body */}
        <div className="mt-8">{renderContentBlocks(blog.content)}</div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-[#E8CFCB] pt-6">
            <span className={`${T} mr-2 text-xs font-bold uppercase tracking-[0.12em] text-[#651A1A]`}>
              Topics:
            </span>
            {tags.map((tag) => (
              <span
                key={tag}
                className={`${T} border border-[#E8CFCB] px-3 py-1 text-xs uppercase tracking-[0.08em] text-[#2b2b2b]`}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Consultation CTA */}
        <section className="mt-12 border border-[#E8CFCB] bg-[#F6EAE8]/40 p-6 sm:p-8 text-center">
          <p className={`${T} text-xs font-bold uppercase tracking-[0.14em] text-[#651A1A]`}>
            Commission &amp; Consultation
          </p>
          <h2 className={`${T} mt-2 text-[clamp(20px,2vw,28px)] font-normal text-[#B5651D]`}>
            Planning a Heritage Restoration or Bespoke Interior?
          </h2>
          <p className={`${T} mx-auto mt-2 max-w-[580px] text-sm leading-[1.7] text-[#2b2b2b]`}>
            Speak with our Jaipur curators and architectural team to source rare pieces or envision a space with lasting character.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/begin-conversation"
              className={`${T} inline-flex items-center justify-center bg-[#651A1A] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#4d1313]`}
            >
              Begin Conversation
            </Link>
            <Link
              href="/blog"
              className={`${T} inline-flex items-center justify-center border border-[#651A1A] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#651A1A] transition-colors hover:bg-[#651A1A] hover:text-white`}
            >
              ← Back to All Articles
            </Link>
          </div>
        </section>
      </article>

      {/* Related Stories */}
      {related.length > 0 && (
        <section className="mx-auto mt-16 max-w-[1320px] px-6 lg:mt-[6vw]">
          <div className="border-t border-[#E8CFCB] pt-10">
            <h2 className={`${T} mb-8 text-center text-[clamp(18px,1.8vw,28px)] font-normal uppercase tracking-[0.06em] text-[#651A1A]`}>
              More from The Royal Journal
            </h2>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <BlogCard key={item.slug} blog={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
