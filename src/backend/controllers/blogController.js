// Blog Controller - Business logic and input validation
import { BlogModel } from "@/backend/models/Blog";

function validateCustomSchema(customSchemaInput) {
  if (!customSchemaInput) return { valid: true };
  if (typeof customSchemaInput === "object" && !Array.isArray(customSchemaInput)) {
    return { valid: true };
  }
  const raw = String(customSchemaInput).trim();
  if (!raw) return { valid: true };

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        valid: false,
        error: "Custom Schema JSON-LD must be a valid JSON object.",
      };
    }
    return { valid: true };
  } catch {
    return {
      valid: false,
      error: "Custom Schema JSON-LD contains invalid JSON syntax.",
    };
  }
}

export const blogController = {
  getAllBlogs: async () => {
    return BlogModel.getAll();
  },

  getPublishedBlogs: async () => {
    return BlogModel.getPublished();
  },

  getBlogById: async (id) => {
    const blog = await BlogModel.findById(id);
    if (!blog) {
      return { error: "Blog post not found", status: 404 };
    }
    return blog;
  },

  getBlogBySlug: async (slug, options = {}) => {
    const blog = await BlogModel.findBySlug(slug, options);
    if (!blog) {
      return { error: "Blog post not found", status: 404 };
    }
    return blog;
  },

  getRelatedBlogs: async (slug, limit = 3) => {
    return BlogModel.getRelated(slug, limit);
  },

  createBlog: async (blogData) => {
    const title = (blogData?.title || "").trim();
    const content = (blogData?.content || "").trim();

    if (!title) {
      return { error: "Blog title is required", status: 400 };
    }
    if (!content) {
      return { error: "Blog content is required", status: 400 };
    }

    const schemaCheck = validateCustomSchema(blogData?.seo?.customSchema);
    if (!schemaCheck.valid) {
      return { error: schemaCheck.error, status: 400 };
    }

    return BlogModel.create({ ...blogData, title, content });
  },

  updateBlog: async (id, updateData) => {
    if (updateData?.title !== undefined && !String(updateData.title).trim()) {
      return { error: "Blog title cannot be empty", status: 400 };
    }
    if (updateData?.content !== undefined && !String(updateData.content).trim()) {
      return { error: "Blog content cannot be empty", status: 400 };
    }

    const schemaCheck = validateCustomSchema(updateData?.seo?.customSchema);
    if (!schemaCheck.valid) {
      return { error: schemaCheck.error, status: 400 };
    }

    const updated = await BlogModel.update(id, updateData);
    if (!updated) {
      return { error: "Blog post not found", status: 404 };
    }
    return updated;
  },

  deleteBlog: async (id) => {
    const deleted = await BlogModel.delete(id);
    if (!deleted) {
      return { error: "Blog post not found", status: 404 };
    }
    return { message: "Blog post deleted successfully" };
  },

  getBlogStats: async () => {
    return BlogModel.getStats();
  },
};
