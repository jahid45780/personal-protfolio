import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  Check,
  Clock,
  Eye,
  FileText,
  Film,
  Images,
  Play,
  Search,
  Share2,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api";
import {
  usePortfolio,
  type BlogCategoryItem,
  type BlogPostItem,
} from "@/context/PortfolioContext";
import SafeArticleContent from "./blog/SafeArticleContent";
import VideoPlayer from "./blog/VideoPlayer";
import PhotoGalleryLightbox from "./blog/PhotoGalleryLightbox";

type ContentFilter = "all" | "video" | "photo" | "article";
type SortMode = "newest" | "oldest" | "views";

function getPostCover(post: BlogPostItem): string {
  if (post.contentType === "video") {
    return post.video?.thumbnailUrl || post.featuredImage || "";
  }
  if (post.contentType === "photo") {
    return post.featuredImage || post.galleryImages?.[0]?.url || "";
  }
  return post.featuredImage || "";
}

function getContentMetaLabel(post: BlogPostItem): string {
  if (post.contentType === "video") {
    return post.video?.duration || post.readTime || "Video";
  }
  if (post.contentType === "photo") {
    const count = post.galleryImages?.length || (post.featuredImage ? 1 : 0);
    return count > 0 ? `${count} photo${count === 1 ? "" : "s"}` : "Photo Gallery";
  }
  return post.readTime || "4 min read";
}

function getContentTypeBadge(type?: string) {
  if (type === "video") {
    return { label: "Video", Icon: Film };
  }
  if (type === "photo") {
    return { label: "Photo Gallery", Icon: Camera };
  }
  return { label: "Article", Icon: FileText };
}

export default function BlogPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { blogPosts, blogCategories, loading } = usePortfolio();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(
    () => searchParams.get("category") || "all"
  );
  const [contentType, setContentType] = useState<ContentFilter>("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortMode>("newest");

  // Detail state for deep links + view counter
  const [fetchedDetail, setFetchedDetail] = useState<BlogPostItem | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [liveViews, setLiveViews] = useState<number | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const viewedSlugRef = useRef<string | null>(null);

  const categoryMap = useMemo(() => {
    const map = new Map<string, BlogCategoryItem>();
    for (const c of blogCategories) {
      map.set(c.name.toLowerCase(), c);
      map.set(c.slug.toLowerCase(), c);
    }
    return map;
  }, [blogCategories]);

  // Combine enabled CMS categories with any extra category found in existing posts
  const displayCategories = useMemo(() => {
    const list: Array<{ name: string; slug: string; color?: string; imageUrl?: string }> =
      blogCategories.map((c) => ({
        name: c.name,
        slug: c.slug,
        color: c.color,
        imageUrl: c.imageUrl,
      }));

    const seen = new Set(list.map((c) => c.name.toLowerCase()));
    for (const p of blogPosts) {
      if (p.category && !seen.has(p.category.toLowerCase())) {
        seen.add(p.category.toLowerCase());
        list.push({
          name: p.category,
          slug: p.category.toLowerCase().replace(/\s+/g, "-"),
          color: "#6366f1",
        });
      }
    }
    return list;
  }, [blogCategories, blogPosts]);

  // Sync URL category query param if user navigates with ?category=
  useEffect(() => {
    const qCat = searchParams.get("category");
    if (qCat) {
      setCategory(qCat);
    }
  }, [searchParams]);

  // Load detail if missing in context & record unique view
  useEffect(() => {
    if (!slug) {
      setFetchedDetail(null);
      setLiveViews(null);
      viewedSlugRef.current = null;
      return;
    }

    const fromContext = blogPosts.find((p) => p.slug === slug);
    if (fromContext) {
      setFetchedDetail(fromContext);
      setLiveViews(fromContext.views ?? 0);
    } else {
      setDetailLoading(true);
      api
        .get<BlogPostItem>(`/blog/${encodeURIComponent(slug)}`)
        .then((res) => {
          setFetchedDetail(res.data);
          setLiveViews(res.data.views ?? 0);
        })
        .catch(() => setFetchedDetail(null))
        .finally(() => setDetailLoading(false));
    }

    if (viewedSlugRef.current !== slug) {
      viewedSlugRef.current = slug;
      api
        .post<{ views: number }>(`/blog/${encodeURIComponent(slug)}/view`)
        .then((res) => {
          if (typeof res.data?.views === "number") {
            setLiveViews(res.data.views);
          }
        })
        .catch(() => {});
    }
  }, [slug, blogPosts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = blogPosts.filter((p) => {
      const catOk =
        category === "all" ||
        p.category.toLowerCase() === category.toLowerCase() ||
        categoryMap.get(p.category.toLowerCase())?.slug === category.toLowerCase();

      const pType = p.contentType || "article";
      const typeOk = contentType === "all" || pType === contentType;
      const featOk = !featuredOnly || Boolean(p.featured);

      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q));

      return catOk && typeOk && featOk && qOk;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "oldest") {
        return String(a.publishedAt || "").localeCompare(String(b.publishedAt || ""));
      }
      if (sortBy === "views") {
        return (b.views || 0) - (a.views || 0);
      }
      return String(b.publishedAt || "").localeCompare(String(a.publishedAt || ""));
    });
  }, [blogPosts, category, categoryMap, contentType, featuredOnly, search, sortBy]);

  const featuredPosts = useMemo(
    () => blogPosts.filter((p) => Boolean(p.featured)).slice(0, 2),
    [blogPosts]
  );

  const handleShare = async (post: BlogPostItem) => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy if share sheet dismissed
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard restriction
    }
  };

  /* ==================== DETAIL VIEW ==================== */
  if (slug) {
    const post = blogPosts.find((p) => p.slug === slug) || fetchedDetail;

    if (detailLoading && !post) {
      return (
        <main className="cms-page-main max-w-4xl mx-auto px-4 space-y-6">
          <div className="h-8 w-40 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
          <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        </main>
      );
    }

    if (!post) {
      return (
        <main className="cms-page-main max-w-3xl mx-auto px-4 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Post not found
          </h1>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-sky-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>
        </main>
      );
    }

    const postType = post.contentType || "article";
    const { label: typeLabel, Icon: TypeIcon } = getContentTypeBadge(postType);
    const catMeta = categoryMap.get(post.category.toLowerCase());
    const galleryItems =
      post.galleryImages && post.galleryImages.length > 0
        ? post.galleryImages
        : post.featuredImage
          ? [{ url: post.featuredImage, caption: "" }]
          : [];

    const relatedPosts = blogPosts
      .filter((p) => p._id !== post._id)
      .sort((a, b) => {
        const aSameCat = a.category.toLowerCase() === post.category.toLowerCase() ? 1 : 0;
        const bSameCat = b.category.toLowerCase() === post.category.toLowerCase() ? 1 : 0;
        if (postType === "video") {
          const aVid = a.contentType === "video" ? 1 : 0;
          const bVid = b.contentType === "video" ? 1 : 0;
          if (bVid !== aVid) return bVid - aVid;
        }
        return bSameCat - aSameCat;
      })
      .slice(0, 3);

    return (
      <main className="cms-page-main text-slate-900 dark:text-white">
        <article className="max-w-4xl mx-auto px-4 sm:px-6 space-y-7">
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-sky-400 hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Journal &amp; Media
            </Link>

            <button
              type="button"
              onClick={() => handleShare(post)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 text-xs font-semibold hover:border-indigo-500/60 transition-colors"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>

          <header className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: catMeta?.color || "#6366f1" }}
                />
                {post.category}
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-sky-400 font-semibold">
                <TypeIcon className="w-3.5 h-3.5" />
                {typeLabel}
              </span>

              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {getContentMetaLabel(post)}
              </span>

              {post.publishedAt && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(post.publishedAt).toLocaleDateString()}
                </span>
              )}

              <span className="inline-flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {liveViews ?? post.views ?? 0} views
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
              {post.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {post.excerpt}
            </p>
          </header>

          {/* Media Payload by Content Type */}
          {postType === "video" && (
            <VideoPlayer
              url={post.video?.url || ""}
              title={post.title}
              thumbnailUrl={post.video?.thumbnailUrl || post.featuredImage}
              duration={post.video?.duration}
              captionsUrl={post.video?.captionsUrl}
              captionsText={post.video?.captionsText}
              provider={post.video?.provider}
            />
          )}

          {postType === "photo" && galleryItems.length > 0 && (
            <PhotoGalleryLightbox
              images={galleryItems}
              layout={post.galleryLayout || "grid"}
              postTitle={post.title}
            />
          )}

          {postType === "article" && post.featuredImage && (
            <img
              src={post.featuredImage}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[460px] object-cover rounded-2xl border border-slate-200 dark:border-slate-800"
            />
          )}

          {post.content?.trim() ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/65 p-6 sm:p-8">
              <SafeArticleContent content={post.content} />
            </div>
          ) : null}

          {post.tags?.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Tags:</span>
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Related Posts / Videos */}
          {relatedPosts.length > 0 && (
            <section className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-5">
              <h2 className="font-display text-xl font-bold">
                {postType === "video" ? "Related Videos & Stories" : "Related Posts"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedPosts.map((rel) => {
                  const cover = getPostCover(rel);
                  const relBadge = getContentTypeBadge(rel.contentType);
                  const RelIcon = relBadge.Icon;
                  return (
                    <Link
                      key={rel._id}
                      to={`/blog/${rel.slug}`}
                      className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 overflow-hidden hover:border-indigo-500/60 transition-colors flex flex-col"
                    >
                      {cover ? (
                        <div className="relative aspect-video bg-slate-950 overflow-hidden">
                          <img
                            src={cover}
                            alt={rel.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          {rel.contentType === "video" && (
                            <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                              <Play className="w-6 h-6 text-white fill-current" />
                            </span>
                          )}
                        </div>
                      ) : null}
                      <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                        <div className="text-[11px] font-medium text-indigo-600 dark:text-sky-400 flex items-center gap-1.5">
                          <RelIcon className="w-3 h-3" />
                          <span>{rel.category}</span>
                        </div>
                        <h3 className="font-display text-sm font-bold line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-sky-400 transition-colors">
                          {rel.title}
                        </h3>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </article>
      </main>
    );
  }

  /* ==================== LISTING VIEW ==================== */
  return (
    <main className="cms-page-main text-slate-900 dark:text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-sky-400">
            Multimedia Journal &amp; Stories
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold">
            Videos, Photos &amp; Articles
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Explore engineering deep dives, video walkthroughs, travel stories, photography, and business insights.
          </p>
        </div>

        {/* Featured Spotlight */}
        {featuredPosts.length > 0 && !search.trim() && category === "all" && contentType === "all" && (
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Featured Highlights</span>
            </div>
            <div
              className={`grid gap-5 ${
                featuredPosts.length > 1 ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
              }`}
            >
              {featuredPosts.map((post) => {
                const cover = getPostCover(post);
                const { label: typeLabel, Icon: TypeIcon } = getContentTypeBadge(post.contentType);
                const catMeta = categoryMap.get(post.category.toLowerCase());
                return (
                  <Link
                    key={post._id}
                    to={`/blog/${post.slug}`}
                    className="group relative rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-white via-white to-indigo-50/60 dark:from-slate-900/90 dark:via-slate-900/80 dark:to-indigo-950/40 overflow-hidden hover:border-indigo-500/60 transition-all grid grid-cols-1 sm:grid-cols-5"
                  >
                    {cover ? (
                      <div className="sm:col-span-2 relative min-h-[190px] bg-slate-950 overflow-hidden">
                        <img
                          src={cover}
                          alt={post.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {post.contentType === "video" && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                            <div className="w-11 h-11 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </div>
                          </div>
                        )}
                      </div>
                    ) : null}
                    <div
                      className={`${
                        cover ? "sm:col-span-3" : "sm:col-span-5"
                      } p-6 flex flex-col justify-between gap-4`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: catMeta?.color || "#6366f1" }}
                            />
                            {post.category}
                          </span>
                          <span className="text-slate-400">·</span>
                          <span className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-sky-400">
                            <TypeIcon className="w-3.5 h-3.5" />
                            {typeLabel}
                          </span>
                        </div>
                        <h2 className="font-display text-xl sm:text-2xl font-bold group-hover:text-indigo-600 dark:group-hover:text-sky-400 transition-colors">
                          {post.title}
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                          {post.excerpt}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1">
                        <span>{getContentMetaLabel(post)}</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-sky-400">
                          Open <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Dynamic Category Filter Bar */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setSearchParams({});
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                category === "all"
                  ? "bg-indigo-600 border-indigo-600 text-white"
                  : "border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-indigo-400"
              }`}
            >
              All Categories
            </button>
            {displayCategories.map((cat) => {
              const active =
                category.toLowerCase() === cat.name.toLowerCase() ||
                category.toLowerCase() === cat.slug.toLowerCase();
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => {
                    setCategory(cat.name);
                    setSearchParams({ category: cat.name });
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    active
                      ? "bg-indigo-600 border-indigo-600 text-white"
                      : "border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 text-slate-700 dark:text-slate-300 hover:border-indigo-400"
                  }`}
                >
                  {cat.imageUrl ? (
                    <img
                      src={cat.imageUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 rounded object-cover"
                    />
                  ) : (
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{
                        backgroundColor: active ? "#ffffff" : cat.color || "#6366f1",
                      }}
                    />
                  )}
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>

          {/* Search, Content Type, Featured & Sort Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="w-full sm:w-auto grid grid-cols-2 min-[460px]:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900/80 border border-slate-300/60 dark:border-slate-800">
              {(
                [
                  { id: "all", label: "All Formats", Icon: Images },
                  { id: "video", label: "Videos", Icon: Film },
                  { id: "photo", label: "Photos", Icon: Camera },
                  { id: "article", label: "Articles", Icon: FileText },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setContentType(id)}
                  className={`min-h-[40px] inline-flex items-center justify-center sm:justify-start gap-1.5 px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    contentType === id
                      ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setFeaturedOnly((v) => !v)}
                className={`min-h-[42px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  featuredOnly
                    ? "bg-amber-500/15 border-amber-500/50 text-amber-600 dark:text-amber-300"
                    : "border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 text-slate-600 dark:text-slate-300"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Featured</span>
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                aria-label="Sort posts"
                className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold bg-white/85 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="views">Most Viewed</option>
              </select>

              <div className="relative flex-1 min-w-[180px] sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title, tags..."
                  className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl text-base sm:text-sm bg-white/85 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Posts Grid */}
        {loading && blogPosts.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/40 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/75 dark:bg-slate-900/50 p-12 text-center space-y-3">
            <p className="text-slate-500 dark:text-slate-400">
              No published posts match the selected filters.
            </p>
            {(category !== "all" || contentType !== "all" || search || featuredOnly) && (
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  setContentType("all");
                  setFeaturedOnly(false);
                  setSearch("");
                  setSearchParams({});
                }}
                className="text-xs font-semibold text-indigo-600 dark:text-sky-400 hover:underline"
              >
                Reset all filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((post) => {
              const pType = post.contentType || "article";
              const cover = getPostCover(post);
              const { label: typeLabel, Icon: TypeIcon } = getContentTypeBadge(pType);
              const catMeta = categoryMap.get(post.category.toLowerCase());

              return (
                <Link
                  key={post._id}
                  to={`/blog/${post.slug}`}
                  className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/65 overflow-hidden hover:border-indigo-500/60 transition-all flex flex-col justify-between"
                >
                  <div>
                    {cover ? (
                      <div className="relative aspect-[16/10] bg-slate-950 overflow-hidden">
                        <img
                          src={cover}
                          alt={post.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {pType === "video" && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/20 transition-colors">
                            <div className="w-12 h-12 rounded-full bg-indigo-600/95 text-white flex items-center justify-center shadow-lg">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </div>
                          </div>
                        )}
                        {pType === "video" && post.video?.duration ? (
                          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-white text-[11px] font-medium">
                            {post.video.duration}
                          </span>
                        ) : null}
                        {pType === "photo" ? (
                          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-white text-[11px] font-medium inline-flex items-center gap-1">
                            <Camera className="w-3 h-3" />
                            {post.galleryImages?.length || 1}
                          </span>
                        ) : null}
                      </div>
                    ) : pType === "video" ? (
                      <div className="relative aspect-[16/10] bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </div>
                        {post.video?.duration ? (
                          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-white text-[11px] font-medium">
                            {post.video.duration}
                          </span>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="p-5 sm:p-6 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: catMeta?.color || "#6366f1" }}
                          />
                          {post.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-sky-400 font-medium">
                          <TypeIcon className="w-3 h-3" />
                          {typeLabel}
                        </span>
                      </div>

                      <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-sky-400 transition-colors line-clamp-2">
                        {post.title}
                      </h2>

                      <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 pb-5 pt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800/70">
                    <span>{getContentMetaLabel(post)}</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {post.views ?? 0}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
