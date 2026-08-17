import type { NewsItem } from "@contracts/types";
import { timeAgo } from "@/lib/format";
import { ExternalLink, Newspaper } from "lucide-react";

const SOURCE_STYLES: Record<string, string> = {
  HinduPost: "bg-[hsl(0,70%,92%)] text-[hsl(0,70%,32%)]",
  VedicFeed: "bg-[hsl(27,96%,90%)] text-[hsl(27,96%,32%)]",
  Devdutt: "bg-[hsl(262,50%,92%)] text-[hsl(262,50%,35%)]",
  "Amar Ujala": "bg-[hsl(348,70%,93%)] text-[hsl(348,70%,35%)]",
  Pragyata: "bg-[hsl(140,40%,90%)] text-[hsl(140,50%,28%)]",
  Varnam: "bg-[hsl(190,60%,90%)] text-[hsl(190,70%,30%)]",
};

export function newsSourceStyle(source: string): string {
  return SOURCE_STYLES[source] ?? "bg-[hsl(43,60%,90%)] text-[hsl(8,60%,30%)]";
}

interface NewsCardProps {
  item: NewsItem;
  compact?: boolean;
}

export function NewsCard({ item, compact }: NewsCardProps) {
  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="post-card group flex h-full flex-col overflow-hidden rounded-xl border border-[hsl(43,50%,82%)] bg-white shadow-md"
    >
      <div className={`relative overflow-hidden ${compact ? "aspect-[16/9]" : "aspect-[16/10]"}`}>
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={(e) => {
              const el = e.currentTarget;
              if (!el.dataset.fbk) {
                el.dataset.fbk = "1";
                el.src = "/assets/hero.jpg";
              }
            }}
            className="card-thumb h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-temple">
            <span className="font-divine text-4xl text-[hsl(35,100%,62%)]">ॐ</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(6,78%,12%)]/70 via-transparent to-transparent" />
        <span className={`absolute left-3 top-3 rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${newsSourceStyle(item.source)}`}>
          {item.source}
        </span>
        <span className="absolute bottom-2.5 right-3 flex items-center gap-1 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
          <Newspaper className="h-3 w-3" /> {timeAgo(item.publishedAt)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <h3 className="line-clamp-2 font-divine text-[15px] font-semibold leading-snug text-[hsl(8,74%,20%)] transition-colors group-hover:text-[hsl(27,96%,45%)]">
          {item.title}
        </h3>
        {!compact && item.description && (
          <p className="mt-2 line-clamp-2 font-body-serif text-[13px] leading-relaxed text-[hsl(20,25%,40%)]">
            {item.description}
          </p>
        )}
        <span className="mt-auto flex items-center gap-1 pt-2.5 text-[11px] font-semibold text-[hsl(27,96%,42%)]">
          Read full article <ExternalLink className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </a>
  );
}
