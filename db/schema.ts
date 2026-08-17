import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  mediumtext,
  int,
  bigint,
  boolean,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const posts = mysqlTable("posts", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 500 }).notNull(),
  category: varchar("category", { length: 100 }).notNull().default("uncategorized"),
  categoryName: varchar("categoryName", { length: 100 }).notNull().default("Uncategorized"),
  excerpt: text("excerpt"),
  contentHtml: text("contentHtml"),
  youtubeIds: text("youtubeIds"),
  imageUrl: text("imageUrl"),
  tags: text("tags"),
  views: int("views").notNull().default(0),
  featured: boolean("featured").notNull().default(false),
  publishedAt: timestamp("publishedAt").notNull().defaultNow(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Post = typeof posts.$inferSelect;
export type InsertPost = typeof posts.$inferInsert;

export const postViewsDaily = mysqlTable(
  "post_views_daily",
  {
    id: serial("id").primaryKey(),
    postId: bigint("postId", { mode: "number", unsigned: true }).notNull(),
    day: varchar("day", { length: 10 }).notNull(), // YYYY-MM-DD
    views: int("views").notNull().default(0),
  },
  (t) => [uniqueIndex("post_day_unique").on(t.postId, t.day)],
);

export type PostViewsDaily = typeof postViewsDaily.$inferSelect;

export const newsItems = mysqlTable("news_items", {
  id: serial("id").primaryKey(),
  guid: varchar("guid", { length: 600 }).notNull().unique(),
  source: varchar("source", { length: 100 }).notNull(),
  title: varchar("title", { length: 600 }).notNull(),
  link: varchar("link", { length: 1000 }).notNull(),
  description: text("description"),
  imageUrl: text("imageUrl"),
  publishedAt: timestamp("publishedAt").notNull().defaultNow(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
});

export type NewsItem = typeof newsItems.$inferSelect;
export type InsertNewsItem = typeof newsItems.$inferInsert;

export const siteSettings = mysqlTable("site_settings", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: mediumtext("value"),
  updatedAt: timestamp("updatedAt")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type SiteSetting = typeof siteSettings.$inferSelect;
