import { useParams, Link } from "react-router";
import { useEffect, useRef, useState } from "react";
import { trpc } from "@/providers/trpc";
import { Seo } from "@/components/Seo";
import { AdSlot } from "@/components/AdSlot";
import { PostCard } from "@/components/PostCard";
import { Sidebar } from "@/components/Sidebar";
import { formatViews, formatDate, ytIds, parseTags } from "@/lib/format";
import { useAuthor } from "@/hooks/useAuthor";
import { Eye, CalendarDays, Tag, Share2, Facebook, Twitter, Mail, Flame, BadgeCheck } from "lucide-react";

export default function PostPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const { data: post, isLoading, error } = trpc.posts.bySlug.useQuery({ slug });
  const { data: related } = trpc.posts.related.useQuery(
    { id: post?.id ?? 0, category: post?.category ?? "" },
    { enabled: !!post },
  );
  const viewMutation = trpc.posts.view.useMutation();
  const author = useAuthor();
  const countedRef = useRef<number | null>(null);
  const [liveViews, setLiveViews] = useState<{ total: number; today: number } | null>(null);

  // Increment the view counter once per post view
  useEffect(() => {
    if (post && countedRef.current !== post.id) {
      countedRef.current = post.id;
      setLiveViews({ total: post.views + 1, today: post.todayViews + 1 });
      viewMutation.mutate(
        { id: post.id },
        { onSuccess: (v) => setLiveViews(v) },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post?.id]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <div className="font-divine text-4xl text-[hsl(8,60%,35%)]">ॐ</div>
        <div className="mt-3 text-[hsl(20,30%,45%)]">Loading sacred post…</div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <div className="font-divine text-4xl text-[hsl(8,60%,35%)]">ॐ</div>
        <h1 className="mt-3 font-divine text-2xl font-bold text-[hsl(8,74%,22%)]">Post not found</h1>
        <Link to="/" className="mt-4 inline-block text-[hsl(27,96%,42%)] hover:underline">← Return home</Link>
      </div>
    );
  }

  const videos = ytIds(post.youtubeIds);
  const tags = parseTags(post.tags);
  const totalViews = liveViews?.total ?? post.views;
  const todayViews = liveViews?.today ?? post.todayViews;
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div className="mandala-bg mx-auto max-w-7xl px-4 pt-8">
      <Seo
        title={`${post.title} — BharatBakthi`}
        description={post.excerpt || post.title}
        image={post.imageUrl ?? undefined}
        type="article"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.excerpt || post.title,
          image: post.imageUrl ? [post.imageUrl] : undefined,
          datePublished: post.publishedAt,
          author: {
            "@type": "Person",
            name: author.name,
            image: author.image,
            jobTitle: author.role,
          },
          publisher: {
            "@type": "Organization",
            name: "BharatBakthi",
            logo: { "@type": "ImageObject", url: "/assets/logo.png" },
          },
          interactionStatistic: {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/WatchAction",
            userInteractionCount: totalViews,
          },
        }}
      />

      <div className="grid gap-10 lg:grid-cols-3">
        <article className="lg:col-span-2">
          {/* Breadcrumb */}
          <nav className="mb-4 flex min-w-0 items-center text-xs text-[hsl(20,30%,50%)]">
            <Link to="/" className="shrink-0 hover:text-[hsl(27,96%,42%)]">Home</Link>
            <span className="mx-1.5 shrink-0">›</span>
            <Link to={`/category/${post.category}`} className="shrink-0 hover:text-[hsl(27,96%,42%)]">{post.categoryName}</Link>
            <span className="mx-1.5 shrink-0">›</span>
            <span className="min-w-0 truncate text-[hsl(8,60%,35%)]">{post.title}</span>
          </nav>

          <span className="rounded bg-[hsl(27,96%,54%)] px-2.5 py-1 font-divine text-[11px] font-bold uppercase tracking-wider text-[hsl(6,78%,14%)]">
            {post.categoryName}
          </span>
          <h1 className="mt-3 font-divine text-2xl font-bold leading-snug text-[hsl(8,74%,20%)] md:text-4xl">
            {post.title}
          </h1>

          {/* Meta row */}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[hsl(43,50%,82%)] pb-4 text-sm text-[hsl(20,25%,45%)]">
            <span className="flex items-center gap-2">
              <img
                src={author.image}
                alt={author.name}
                className="h-9 w-9 rounded-full border-2 border-[hsl(43,74%,49%)] object-cover"
              />
              <span className="leading-tight">
                <span className="flex items-center gap-1 font-semibold text-[hsl(8,60%,30%)]">
                  {author.name} <BadgeCheck className="h-3.5 w-3.5 text-[hsl(27,96%,50%)]" />
                </span>
                <span className="block text-[11px] text-[hsl(20,30%,55%)]">{author.role}</span>
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4 text-[hsl(27,96%,50%)]" /> {formatDate(post.publishedAt)}
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-[hsl(43,80%,90%)] px-3 py-1 font-semibold text-[hsl(8,70%,30%)]">
              <Eye className="h-4 w-4" /> {formatViews(totalViews)} Total Views
            </span>
            <span className="flex items-center gap-1.5 rounded-full bg-[hsl(27,96%,54%)]/20 px-3 py-1 font-semibold text-[hsl(27,96%,38%)]">
              <Flame className="h-4 w-4" /> {formatViews(todayViews)} Views Today
            </span>
            <span className="flex items-center gap-2">
              <Share2 className="h-4 w-4 text-[hsl(27,96%,50%)]" />
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noreferrer" aria-label="Share on Facebook" className="rounded-full bg-[hsl(221,44%,41%)] p-1.5 text-white transition hover:scale-110">
                <Facebook className="h-3.5 w-3.5" />
              </a>
              <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}`} target="_blank" rel="noreferrer" aria-label="Share on X" className="rounded-full bg-black p-1.5 text-white transition hover:scale-110">
                <Twitter className="h-3.5 w-3.5" />
              </a>
              <a href={`mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(shareUrl)}`} aria-label="Share by email" className="rounded-full bg-[hsl(8,60%,40%)] p-1.5 text-white transition hover:scale-110">
                <Mail className="h-3.5 w-3.5" />
              </a>
            </span>
          </div>

          {/* Videos */}
          {videos.map((vid, i) => (
            <div key={vid} className="gold-frame mt-6 overflow-hidden rounded-xl">
              <div className="aspect-video">
                <iframe
                  className="h-full w-full"
                  src={`https://www.youtube.com/embed/${vid}?rel=0`}
                  title={`${post.title} — video ${i + 1}`}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          ))}

          {/* Featured image if no video */}
          {!videos.length && post.imageUrl && (
            <img src={post.imageUrl} alt={post.title} className="gold-frame mt-6 w-full rounded-xl object-cover" />
          )}

          {/* Ad after video */}
          <div className="mt-8">
            <AdSlot slot="4000000001" format="horizontal" minHeight={90} />
          </div>

          {/* Content */}
          {post.contentHtml && post.contentHtml !== `<p>${post.title}</p>` && (
            <div
              className="post-content mt-8 rounded-xl border border-[hsl(43,50%,85%)] bg-white p-6 shadow-sm md:p-8"
              dangerouslySetInnerHTML={{ __html: post.contentHtml }}
            />
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Tag className="h-4 w-4 text-[hsl(27,96%,50%)]" />
              {tags.map((t) => (
                <Link
                  key={t}
                  to={`/search?q=${encodeURIComponent(t)}`}
                  className="rounded-full border border-[hsl(43,60%,75%)] bg-[hsl(44,70%,94%)] px-3 py-1 text-xs font-medium text-[hsl(8,60%,30%)] transition hover:bg-[hsl(27,96%,54%)] hover:text-[hsl(6,78%,14%)]"
                >
                  {t}
                </Link>
              ))}
            </div>
          )}

          {/* About the author */}
          <div className="mt-8 flex flex-col items-start gap-4 rounded-xl border border-[hsl(43,60%,80%)] bg-[hsl(44,70%,96%)] p-5 shadow-sm sm:flex-row sm:items-center">
            <img
              src={author.image}
              alt={author.name}
              className="h-20 w-20 shrink-0 rounded-full border-[3px] border-[hsl(43,74%,49%)] object-cover shadow-md"
            />
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[hsl(27,96%,45%)]">
                About the Author
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 font-divine text-lg font-bold text-[hsl(8,74%,22%)]">
                {author.name}
                <BadgeCheck className="h-4 w-4 text-[hsl(27,96%,50%)]" />
              </div>
              <p className="mt-1.5 font-body-serif text-[13px] leading-relaxed text-[hsl(20,25%,40%)]">
                {author.bio}
              </p>
            </div>
          </div>

          {/* In-article ad */}
          <div className="mt-8">
            <AdSlot slot="4000000002" format="rectangle" minHeight={250} />
          </div>

          {/* Related */}
          {related && related.length > 0 && (
            <section className="mt-12">
              <h2 className="section-heading font-divine text-2xl font-bold text-[hsl(8,74%,22%)]">
                Related Posts
              </h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((p) => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>
            </section>
          )}
        </article>

        <div className="lg:sticky lg:top-40 lg:self-start">
          <Sidebar adSlotTop="4000000003" adSlotBottom="4000000004" />
        </div>
      </div>
    </div>
  );
}
