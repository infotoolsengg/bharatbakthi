import Parser from "rss-parser";
import { getDb } from "./queries/connection";
import { newsItems, type InsertNewsItem } from "../db/schema";
import { lt, sql, desc } from "drizzle-orm";

/**
 * Hindu spiritual news aggregation.
 * Feeds are verified reachable from this server; each is fetched in parallel,
 * items are de-duplicated by guid, and old items are pruned.
 */
// English-language spiritual sources only (per site owner's requirement)
const FEEDS: { source: string; url: string }[] = [
  { source: "ISKCON News", url: "https://iskconnews.org/feed/" },
  { source: "VedicFeed", url: "https://vedicfeed.com/feed/" },
  { source: "Devdutt", url: "https://devdutt.com/feed/" },
  { source: "Hinduism Today", url: "https://www.hinduismtoday.com/feed/" },
  { source: "Temple Connect", url: "https://templeconnect.com/feed/" },
  { source: "Pragyata", url: "https://pragyata.com/feed/" },
  { source: "Varnam", url: "https://www.varnam.org/feed/" },
];

// Indic scripts — titles/descriptions containing these are not English
// (Devanagari, Bengali, Gurmukhi, Gujarati, Oriya, Tamil, Telugu, Kannada, Malayalam)
const NON_ENGLISH_RE = new RegExp(
  "[\\u0900-\\u097F\\u0980-\\u09FF\\u0A00-\\u0A7F\\u0A80-\\u0AFF\\u0B00-\\u0B7F\\u0B80-\\u0BFF\\u0C00-\\u0C7F\\u0C80-\\u0CFF\\u0D00-\\u0D7F]",
);

// Political news is excluded from this devotional feed
const POLITICAL_RE = new RegExp(
  [
    "elections?", "politics", "political", "politicians?", "parliament",
    "\\bBJP\\b", "\\bCongress\\b", "\\bModi\\b", "Rahul Gandhi", "Amit Shah", "\\bAAP\\b",
    "opposition", "prime minister", "\\bpresident\\b", "ministers?", "ministry",
    "geopolitic", "sanctions?", "tariffs?", "\\bNATO\\b", "White House", "Kremlin",
    "Pentagon", "votes?", "voting", "ballot", "referendum", "left-wing", "right-wing",
    "protests?", "riots?", "corruption", "\\bscams?\\b", "terror(ists?|ism| attack)?",
    "militants?", "Pakistan", "\\bHamas\\b", "\\bGaza\\b", "\\bUkraine\\b",
    "trade war", "border (dispute|tension|clash)", "\\bmilitary\\b", "\\bcoup\\b",
    "\\bFCRA\\b", "\\bNGOs?\\b", "foreign funding", "leftist", "rightist",
    "communist", "socialist agenda", "impeach", "parliamentary",
  ].join("|"),
  "i",
);

function isEnglishSpiritual(title: string, description: string): boolean {
  const text = `${title} ${description}`;
  if (NON_ENGLISH_RE.test(text)) return false;
  if (POLITICAL_RE.test(text)) return false;
  return true;
}

const MAX_ITEMS_PER_FEED = 40;
const PRUNE_OLDER_THAN_DAYS = 120; // generous: VedicFeed/Pragyata publish evergreen content
const HARD_CAP_TOTAL = 1200;

type ItemFields = {
  mediaContent?: { $?: { url?: string } } | { $?: { url?: string } }[];
  mediaThumbnail?: { $?: { url?: string } } | { $?: { url?: string } }[];
  contentEncoded?: string;
};

const parser = new Parser<ItemFields>({
  timeout: 15000,
  headers: { "User-Agent": "Mozilla/5.0 (compatible; BharatBakthi/1.0; +https://bharatbakthi.com)" },
  customFields: {
    item: [
      ["media:content", "mediaContent"],
      ["media:thumbnail", "mediaThumbnail"],
      ["content:encoded", "contentEncoded"],
    ],
  },
});

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&#\d+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function firstImgUrl(html: string | undefined): string | null {
  if (!html) return null;
  const m = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  const url = m?.[1] ?? null;
  return url && /^https?:\/\//i.test(url) ? url : null;
}

function mediaUrl(field: ItemFields["mediaContent"]): string | null {
  if (!field) return null;
  const one = Array.isArray(field) ? field[0] : field;
  const url = one?.$?.url ?? null;
  return url && /^https?:\/\//i.test(url) ? url : null;
}

function parseDate(item: { isoDate?: string; pubDate?: string }): Date {
  const d = item.isoDate ? new Date(item.isoDate) : item.pubDate ? new Date(item.pubDate) : null;
  if (d && !isNaN(d.getTime())) {
    // Clamp future dates (bad feeds) to now
    return d.getTime() > Date.now() + 6 * 3600_000 ? new Date() : d;
  }
  return new Date();
}

let refreshing: Promise<{ added: number; errors: string[] }> | null = null;

export function refreshNews(): Promise<{ added: number; errors: string[] }> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const db = getDb();
    const rows: InsertNewsItem[] = [];
    const errors: string[] = [];

    const results = await Promise.allSettled(
      FEEDS.map(async (feed) => {
        const parsed = await parser.parseURL(feed.url);
        const items = (parsed.items ?? []).slice(0, MAX_ITEMS_PER_FEED);
        for (const item of items) {
          const link = item.link?.trim();
          const title = item.title?.trim();
          if (!link || !title) continue;
          const rawDesc = item.contentSnippet || item.content || item.contentEncoded || "";
          const description = stripHtml(rawDesc).slice(0, 320);
          const cleanTitle = stripHtml(title).slice(0, 590);
          // English-only, non-political curation
          if (!isEnglishSpiritual(cleanTitle, description)) continue;
          const imageUrl =
            (item.enclosure?.url && /^https?:\/\//i.test(item.enclosure.url) ? item.enclosure.url : null) ??
            mediaUrl(item.mediaContent) ??
            mediaUrl(item.mediaThumbnail) ??
            firstImgUrl(item.contentEncoded) ??
            firstImgUrl(item.content);
          rows.push({
            guid: (item.guid || link).slice(0, 600),
            source: feed.source,
            title: cleanTitle,
            link: link.slice(0, 990),
            description: description || null,
            imageUrl,
            publishedAt: parseDate(item),
          });
        }
      }),
    );

    results.forEach((r, i) => {
      if (r.status === "rejected") errors.push(`${FEEDS[i].source}: ${String(r.reason).slice(0, 120)}`);
    });

    // Insert, ignoring duplicates (unique guid). Chunk to stay under packet limits.
    let added = 0;
    for (let i = 0; i < rows.length; i += 50) {
      const chunk = rows.slice(i, i + 50);
      if (!chunk.length) break;
      const res = await db
        .insert(newsItems)
        .values(chunk)
        // Touch createdAt on re-fetch so items still served by a live feed stay fresh
        .onDuplicateKeyUpdate({ set: { guid: sql`VALUES(guid)`, createdAt: sql`CURRENT_TIMESTAMP` } });
      added += Number((res as unknown as [{ affectedRows?: number }])[0]?.affectedRows ?? 0);
    }

    // Prune: items not served by any feed for N days (createdAt = last seen), then hard-cap
    await db.delete(newsItems).where(lt(newsItems.createdAt, new Date(Date.now() - PRUNE_OLDER_THAN_DAYS * 86400_000)));
    await db.execute(sql`DELETE n FROM news_items n
      LEFT JOIN (SELECT id FROM news_items ORDER BY publishedAt DESC, id DESC LIMIT ${HARD_CAP_TOTAL}) keep
      ON n.id = keep.id WHERE keep.id IS NULL`);

    const [{ c }] = await db.select({ c: sql<number>`count(*)` }).from(newsItems);
    console.log(`[news] refresh done — ${added} rows written, ${c} total, errors: ${errors.length ? errors.join(" | ") : "none"}`);
    return { added, errors };
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/** Re-fetch if the newest stored item is older than maxAgeMs (or table empty). */
export async function ensureNewsFresh(maxAgeMs = 20 * 60_000): Promise<void> {
  try {
    const db = getDb();
    const [latest] = await db
      .select({ createdAt: newsItems.createdAt })
      .from(newsItems)
      .orderBy(desc(newsItems.createdAt))
      .limit(1);
    const stale = !latest || Date.now() - latest.createdAt.getTime() > maxAgeMs;
    if (stale) await refreshNews();
  } catch (e) {
    console.error("[news] freshness check failed:", e);
  }
}
