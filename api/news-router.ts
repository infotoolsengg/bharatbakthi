import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { newsItems } from "../db/schema";
import { desc, eq, sql, type SQL } from "drizzle-orm";
import { ensureNewsFresh, refreshNews } from "./news-fetcher";

export const newsRouter = createRouter({
  /** Paginated news list, newest first, optional source filter. */
  list: publicQuery
    .input(
      z.object({
        source: z.string().optional(),
        limit: z.number().int().min(1).max(60).default(24),
        offset: z.number().int().min(0).default(0),
      }),
    )
    .query(async ({ input }) => {
      await ensureNewsFresh();
      const db = getDb();
      const where: SQL | undefined = input.source ? eq(newsItems.source, input.source) : undefined;
      const rows = await db
        .select()
        .from(newsItems)
        .where(where)
        .orderBy(desc(newsItems.publishedAt), desc(newsItems.id))
        .limit(input.limit)
        .offset(input.offset);
      const [{ c }] = await db
        .select({ c: sql<number>`count(*)` })
        .from(newsItems)
        .where(where);
      return { rows, total: Number(c) };
    }),

  /** Latest N across all sources — for the homepage strip. */
  latest: publicQuery
    .input(z.object({ limit: z.number().int().min(1).max(20).default(8) }).optional())
    .query(async ({ input }) => {
      await ensureNewsFresh();
      const db = getDb();
      return db
        .select()
        .from(newsItems)
        .orderBy(desc(newsItems.publishedAt), desc(newsItems.id))
        .limit(input?.limit ?? 8);
    }),

  /** Distinct sources with item counts — for filter chips. */
  sources: publicQuery.query(async () => {
    const db = getDb();
    const rows = await db
      .select({ source: newsItems.source, count: sql<number>`count(*)` })
      .from(newsItems)
      .groupBy(newsItems.source)
      .orderBy(desc(sql`count(*)`));
    return rows.map((r) => ({ source: r.source, count: Number(r.count) }));
  }),

  /** Manual refresh (public but harmless — guarded against concurrency). */
  refresh: publicQuery.mutation(() => refreshNews()),
});
