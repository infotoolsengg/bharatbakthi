import { Link } from "react-router";
import type { Post } from "@contracts/types";
import { formatViews, formatDate, ytThumb } from "@/lib/format";
import { Eye, CalendarDays, Play } from "lucide-react";

interface PostCardProps {
  post: Post;
  large?: boolean;
}

export function PostCard({ post, large }: PostCardProps) {
  return (
    <Link
      to={`/${post.slug}`}
      className={`post-card group block overflow-hidden rounded-xl border border-[hsl(43,50%,82%)] bg-white shadow-md ${large ? "md:col-span-2 md:row-span-2" : ""}`}
    >
      <div className={`relative overflow-hidden ${large ? "aspect-[16/9] md:aspect-auto md:h-full md:min-h-[280px]" : "aspect-[16/10]"}`}>
        <img
          src={ytThumb(post.youtubeIds, post.imageUrl)}
          alt={post.title}
          loading="lazy"
          onError={(e) => {
            const el = e.currentTarget;
            if (!el.dataset.fbk) {
              el.dataset.fbk = "1";
              el.src = "/assets/hero.jpg";
            }
          }}
          className="card-thumb h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(6,78%,12%)]/80 via-transparent to-transparent" />
        {/* play button */}
        <div className="card-play absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/80 bg-[hsl(8,74%,25%)]/80 backdrop-blur">
            <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
          </div>
        </div>
        {/* category badge */}
        <span className="absolute left-3 top-3 rounded bg-[hsl(27,96%,54%)] px-2 py-0.5 font-divine text-[10px] font-bold uppercase tracking-wider text-[hsl(6,78%,14%)]">
          {post.categoryName}
        </span>
        {/* views */}
        <span className="absolute bottom-2.5 right-3 flex items-center gap-1 rounded bg-black/50 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur">
          <Eye className="h-3 w-3" /> {formatViews(post.views)}
        </span>
      </div>
      <div className="p-3.5">
        <h3 className={`font-divine font-semibold leading-snug text-[hsl(8,74%,20%)] transition-colors group-hover:text-[hsl(27,96%,45%)] ${large ? "text-lg md:text-xl" : "line-clamp-2 text-[15px]"}`}>
          {post.title}
        </h3>
        {large && post.excerpt && (
          <p className="mt-2 line-clamp-2 font-body-serif text-sm text-[hsl(20,25%,40%)]">{post.excerpt}</p>
        )}
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[hsl(30,25%,50%)]">
          <CalendarDays className="h-3 w-3" />
          {formatDate(post.publishedAt)}
        </div>
      </div>
    </Link>
  );
}
