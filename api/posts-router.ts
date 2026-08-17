import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import {
  listPosts,
  getPostBySlug,
  incrementViews,
  getTodayViews,
  getTrending,
  getRelated,
  getCategoryCounts,
  createPost,
  updatePost,
  deletePost,
  getStats,
} from "./queries/posts";
import { TRPCError } from "@trpc/server";

const postInput = z.object({
  slug: z.string().min(1).max(255),
  title: z.string().min(1).max(500),
  category: z.string().min(1).max(100),
  categoryName: z.string().min(1).max(100),
  excerpt: z.string().optional().default(""),
  contentHtml: z.string().optional().default(""),
  youtubeIds: z.string().optional().default("[]"),
  imageUrl: z.string().optional().default(""),
  tags: z.string().optional().default("[]"),
  views: z.number().int().min(0).optional().default(0),
  featured: z.boolean().optional().default(false),
  publishedAt: z.date().optional(),
});

export const postsRouter = createRouter({
  list: publicQuery
    .input(
      z.object({
        category: z.string().optional(),
        search: z.string().optional(),
        sort: z.enum(["latest", "popular", "oldest"]).optional(),
        limit: z.number().int().min(1).max(60).default(12),
        offset: z.number().int().min(0).default(0),
      }),
    )
    .query(({ input }) => listPosts(input)),

  bySlug: publicQuery.input(z.object({ slug: z.string() })).query(async ({ input }) => {
    const post = await getPostBySlug(input.slug);
    if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Post not found" });
    const todayViews = await getTodayViews(post.id);
    return { ...post, todayViews };
  }),

  view: publicQuery
    .input(z.object({ id: z.number().int() }))
    .mutation(({ input }) => incrementViews(input.id)),

  trending: publicQuery
    .input(z.object({ limit: z.number().int().min(1).max(20).default(10) }).optional())
    .query(({ input }) => getTrending(input?.limit ?? 10)),

  related: publicQuery
    .input(z.object({ id: z.number().int(), category: z.string() }))
    .query(({ input }) => getRelated(input.id, input.category)),

  categories: publicQuery.query(() => getCategoryCounts()),

  stats: publicQuery.query(() => getStats()),

  // Admin operations

  /** Look up a YouTube video's title/author/embeddability — powers the easy
   *  "paste a link" flow in the admin post editor. */
  youtubeMeta: adminQuery
    .input(z.object({ id: z.string().regex(/^[\w-]{11}$/, "Invalid YouTube video ID") }))
    .query(async ({ input }) => {
      try {
        const res = await fetch(
          `https://noembed.com/embed?url=https://www.youtube.com/watch?v=${input.id}`,
          { signal: AbortSignal.timeout(12000) },
        );
        const data = (await res.json()) as {
          error?: string;
          title?: string;
          author_name?: string;
        };
        if (data.error) {
          return {
            id: input.id,
            ok: false as const,
            reason: data.error.includes("401") || data.error.includes("403")
              ? "Embedding disabled by the video owner"
              : "Video not found on YouTube",
          };
        }
        return {
          id: input.id,
          ok: true as const,
          title: data.title ?? "",
          author: data.author_name ?? "",
          thumbnail: `https://i.ytimg.com/vi/${input.id}/hqdefault.jpg`,
        };
      } catch {
        return { id: input.id, ok: false as const, reason: "Could not verify the video right now" };
      }
    }),

  create: adminQuery.input(postInput).mutation(async ({ input }) => {
    const id = await createPost({
      ...input,
      publishedAt: input.publishedAt ?? new Date(),
    });
    return { id };
  }),

  update: adminQuery
    .input(z.object({ id: z.number().int() }).merge(postInput.partial()))
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await updatePost(id, data);
      return { ok: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ input }) => {
      await deletePost(input.id);
      return { ok: true };
    }),
});
