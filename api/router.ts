import { authRouter } from "./auth-router";
import { postsRouter } from "./posts-router";
import { newsRouter } from "./news-router";
import { settingsRouter } from "./settings-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  posts: postsRouter,
  news: newsRouter,
  settings: settingsRouter,
});

export type AppRouter = typeof appRouter;
