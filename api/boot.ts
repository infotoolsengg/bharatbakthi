import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { env } from "./lib/env";
import { createOAuthCallbackHandler } from "./kimi/auth";
import { Paths } from "@contracts/constants";

const app = new Hono<{ Bindings: HttpBindings }>();

app.use(bodyLimit({ maxSize: 50 * 1024 * 1024 }));
app.get(Paths.oauthCallback, createOAuthCallbackHandler());
app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});
app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

// Dynamic SEO sitemap (includes all posts, updates automatically)
app.get("/sitemap.xml", async (c) => {
  const { listPosts } = await import("./queries/posts");
  const { rows } = await listPosts({ limit: 60, offset: 0, sort: "latest" });
  // fetch all posts in pages
  let all = [...rows];
  let offset = all.length;
  while (true) {
    const { rows: more } = await listPosts({ limit: 60, offset, sort: "latest" });
    if (!more.length) break;
    all = all.concat(more);
    offset += more.length;
  }
  const origin = new URL(c.req.url).origin;
  const urls = all
    .map(
      (p) => `  <url>
    <loc>${origin}/${p.slug}</loc>
    <lastmod>${p.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${origin}/news</loc>
    <changefreq>hourly</changefreq>
    <priority>0.9</priority>
  </url>
${urls}
</urlset>`;
  return c.text(xml, 200, { "Content-Type": "application/xml" });
});

export default app;

// Hindu spiritual news: initial fetch at boot, then refresh every 20 minutes
{
  const { refreshNews } = await import("./news-fetcher");
  void refreshNews().catch((e) => console.error("[news] initial refresh failed:", e));
  setInterval(() => {
    void refreshNews().catch((e) => console.error("[news] scheduled refresh failed:", e));
  }, 20 * 60_000);
}

if (env.isProduction) {
  const { serve } = await import("@hono/node-server");
  const { serveStaticFiles } = await import("./lib/vite");
  serveStaticFiles(app);

  const port = parseInt(process.env.PORT || "3000");
  serve({ fetch: app.fetch, port }, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
