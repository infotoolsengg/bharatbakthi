import { getDb } from "../api/queries/connection";
import { posts } from "./schema";
import data from "./posts_data.json";

interface ScrapedPost {
  url: string;
  slug: string;
  title: string;
  category: string;
  category_name: string;
  views: number;
  wp_id: number | null;
  youtube: string[];
  image: string;
  tags: string[];
  content_html: string;
  content_text: string;
  date: string;
}

async function seed() {
  const db = getDb();
  console.log("Seeding database...");

  const rows = (data as ScrapedPost[]).map((p) => {
    const excerpt =
      p.content_text.length > 220
        ? p.content_text.slice(0, 220).trim() + "…"
        : p.content_text;
    const ytThumb = p.youtube.length
      ? `https://i.ytimg.com/vi/${p.youtube[0]}/hqdefault.jpg`
      : "";
    return {
      slug: p.slug,
      title: p.title,
      category: p.category,
      categoryName: p.category_name,
      excerpt: excerpt || p.title,
      contentHtml: p.content_html || `<p>${p.title}</p>`,
      youtubeIds: JSON.stringify(p.youtube),
      imageUrl: p.image || ytThumb,
      tags: JSON.stringify(p.tags),
      views: p.views,
      featured: p.views >= 3000,
      publishedAt: p.date ? new Date(p.date) : new Date("2015-10-01"),
    };
  });

  // Insert in chunks to avoid packet-size limits
  const CHUNK = 40;
  for (let i = 0; i < rows.length; i += CHUNK) {
    await db
      .insert(posts)
      .values(rows.slice(i, i + CHUNK))
      .onDuplicateKeyUpdate({ set: { slug: rows[i].slug } });
    console.log(`Inserted ${Math.min(i + CHUNK, rows.length)}/${rows.length}`);
  }

  console.log("Done.");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
