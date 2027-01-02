import { notFound } from "next/navigation";
import BlogDetail from "@/components/BlogDetail";
import { blogController } from "@/backend/controllers/blogController";
import {
  getBlogBreadcrumbSchema,
  getBlogMetadata,
  getBlogSchema,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const blog = await blogController.getBlogBySlug(slug);
  if (!blog || blog.error) {
    notFound();
  }
  return getBlogMetadata(blog);
}

export default async function BlogArticlePage({ params }) {
  const { slug } = await params;
  const blog = await blogController.getBlogBySlug(slug);
  if (!blog || blog.error) {
    notFound();
  }

  const related = await blogController.getRelatedBlogs(slug, 3);
  const schema = getBlogSchema(blog);
  const breadcrumbSchema = getBlogBreadcrumbSchema(blog);

  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      )}
      {breadcrumbSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
        />
      )}
      <BlogDetail blog={blog} related={related} />
    </>
  );
}
