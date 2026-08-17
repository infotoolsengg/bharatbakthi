import { getDb } from "../api/queries/connection";
import { posts } from "./schema";
import { writeFileSync } from "fs";

async function checkVideo(id: string): Promise<boolean> {
  try {
    const r = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${id}`, {
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) return false;
    const j = (await r.json()) as { error?: string; title?: string };
    return !j.error;
  } catch {
    return false;
  }
}

async function main() {
  const db = getDb();
  const all = await db.select().from(posts);
  const tasks = all.flatMap((p) =>
    (JSON.parse(p.youtubeIds || "[]") as string[]).map((id) => ({
      postId: p.id, slug: p.slug, title: p.title, id,
    })),
  );
  console.log(`checking ${tasks.length} video ids across ${all.length} posts...`);
  const dead: { postId: number; slug: string; title: string; deadIds: string[] }[] = [];
  const CONC = 25;
  for (let i = 0; i < tasks.length; i += CONC) {
    const chunk = tasks.slice(i, i + CONC);
    const res = await Promise.all(chunk.map((t) => checkVideo(t.id)));
    chunk.forEach((t, j) => {
      if (!res[j]) {
        const ex = dead.find((d) => d.postId === t.postId);
        if (ex) ex.deadIds.push(t.id);
        else dead.push({ postId: t.postId, slug: t.slug, title: t.title, deadIds: [t.id] });
      }
    });
    if ((i + CONC) % 100 === 0) console.log(`${Math.min(i + CONC, tasks.length)}/${tasks.length} done, ${dead.length} dead`);
  }
  // retry pass for network flakiness
  if (dead.length) {
    console.log(`retrying ${dead.length} flagged...`);
    const stillDead: typeof dead = [];
    for (const d of dead) {
      const okIds: string[] = [];
      for (const id of d.deadIds) {
        await new Promise((r) => setTimeout(r, 300));
        if (!(await checkVideo(id))) okIds.push(id);
      }
      if (okIds.length) stillDead.push({ ...d, deadIds: okIds });
    }
    writeFileSync("/tmp/dead_videos.json", JSON.stringify(stillDead, null, 1));
    console.log(`CONFIRMED DEAD POSTS: ${stillDead.length}`);
    stillDead.forEach((d) => console.log(`- ${d.postId} ${d.title} [${d.deadIds.join(",")}]`));
  } else {
    writeFileSync("/tmp/dead_videos.json", "[]");
    console.log("no dead videos");
  }
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
