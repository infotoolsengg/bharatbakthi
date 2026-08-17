import { desc, asc, eq, like, or, sql, and } from "drizzle-orm";
import { getDb } from "./connection";
import { posts, postViewsDaily, type InsertPost } from "../../db/schema";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
}

export async function listPosts(opts: {
  category?: string;
  search?: string;
  sort?: "latest" | "popular" | "oldest";
  limit: number;
  offset: number;
}) {
  const db = getDb();
  const conds = [];
  if (opts.category) conds.push(eq(posts.category, opts.category));
  if (opts.search) {
    const q = `%${opts.search}%`;
    conds.push(or(like(posts.title, q), like(posts.excerpt, q), like(posts.tags, q)));
  }
  const where = conds.length ? and(...conds) : undefined;
  const orderBy =
    opts.sort === "popular"
      ? desc(posts.views)
      : opts.sort === "oldest"
        ? asc(posts.publishedAt)
        : desc(posts.publishedAt);

  const rows = await db
    .select()
    .from(posts)
    .where(where)
    .orderBy(orderBy)
    .limit(opts.limit)
    .offset(opts.offset);
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(posts)
    .where(where);
  return { rows, total: Number(count) };
}

export async function getPostBySlug(slug: string) {
  const db = getDb();
  const [row] = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
  return row ?? null;
}

export async function incrementViews(id: number) {
  const db = getDb();
  const day = todayKey();
  await db
    .update(posts)
    .set({ views: sql`${posts.views} + 1` })
    .where(eq(posts.id, id));
  // Track today's views as well
  await db
    .insert(postViewsDaily)
    .values({ postId: id, day, views: 1 })
    .onDuplicateKeyUpdate({
      set: { views: sql`${postViewsDaily.views} + 1` },
    });
  const [row] = await db
    .select({ views: posts.views })
    .from(posts)
    .where(eq(posts.id, id));
  const [daily] = await db
    .select({ views: postViewsDaily.views })
    .from(postViewsDaily)
    .where(and(eq(postViewsDaily.postId, id), eq(postViewsDaily.day, day)));
  return { total: row?.views ?? 0, today: daily?.views ?? 1 };
}

export async function getTodayViews(id: number): Promise<number> {
  const db = getDb();
  const [daily] = await db
    .select({ views: postViewsDaily.views })
    .from(postViewsDaily)
    .where(and(eq(postViewsDaily.postId, id), eq(postViewsDaily.day, todayKey())));
  return daily?.views ?? 0;
}

export async function getTrending(limit = 10) {
  const db = getDb();
  return db.select().from(posts).orderBy(desc(posts.views)).limit(limit);
}

export async function getRelated(postId: number, category: string, limit = 6) {
  const db = getDb();
  return db
    .select()
    .from(posts)
    .where(and(eq(posts.category, category), sql`${posts.id} != ${postId}`))
    .orderBy(desc(posts.views))
    .limit(limit);
}

export async function getCategoryCounts() {
  const db = getDb();
  return db
    .select({
      category: posts.category,
      categoryName: posts.categoryName,
      count: sql<number>`count(*)`,
      totalViews: sql<number>`sum(${posts.views})`,
    })
    .from(posts)
    .groupBy(posts.category, posts.categoryName)
    .orderBy(desc(sql`count(*)`));
}

export async function createPost(data: Omit<InsertPost, "id" | "createdAt" | "updatedAt">) {
  const db = getDb();
  const [result] = await db.insert(posts).values(data);
  return result.insertId;
}

export async function updatePost(id: number, data: Partial<InsertPost>) {
  const db = getDb();
  await db.update(posts).set(data).where(eq(posts.id, id));
}

export async function deletePost(id: number) {
  const db = getDb();
  await db.delete(posts).where(eq(posts.id, id));
}

export async function getStats() {
  const db = getDb();
  const [row] = await db
    .select({
      totalPosts: sql<number>`count(*)`,
      totalViews: sql<number>`coalesce(sum(${posts.views}),0)`,
    })
    .from(posts);
  return { totalPosts: Number(row.totalPosts), totalViews: Number(row.totalViews) };
}
