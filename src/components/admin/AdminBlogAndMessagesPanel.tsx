import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bold,
  Camera,
  Eye,
  FileText,
  Film,
  FolderCog,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Mail,
  MailOpen,
  Pencil,
  Plus,
  Quote,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import type {
  BlogCategoryItem,
  BlogGalleryImage,
  BlogPostItem,
} from "@/context/PortfolioContext";
import SafeArticleContent from "@/components/blog/SafeArticleContent";
import VideoPlayer from "@/components/blog/VideoPlayer";
import AdminBlogCategoriesManager from "./AdminBlogCategoriesManager";

interface PanelProps {
  onNotify: (type: "success" | "error", msg: string) => void;
  onDataChanged: () => Promise<void>;
}

type PostType = "article" | "video" | "photo";

interface BlogFormState {
  contentType: PostType;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tagsText: string;
  featuredImage: string;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  status: "draft" | "published" | "scheduled";
  publishedAt: string;
  videoUrl: string;
  videoThumbnailUrl: string;
  videoDuration: string;
  videoCaptionsUrl: string;
  videoCaptionsText: string;
  galleryLayout: "grid" | "masonry" | "carousel";
  galleryImages: BlogGalleryImage[];
}

function createInitialForm(
  type: PostType = "article",
  defaultCategory = "Technology"
): BlogFormState {
  return {
    contentType: type,
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    category: defaultCategory,
    tagsText: "",
    featuredImage: "",
    featured: false,
    seoTitle: "",
    seoDescription: "",
    status: "published",
    publishedAt: new Date().toISOString().slice(0, 16),
    videoUrl: "",
    videoThumbnailUrl: "",
    videoDuration: "",
    videoCaptionsUrl: "",
    videoCaptionsText: "",
    galleryLayout: "grid",
    galleryImages: [],
  };
}

/* ==================== BLOG PANEL ==================== */
export function AdminBlogPanel({ onNotify, onDataChanged }: PanelProps) {
  const [subTab, setSubTab] = useState<"posts" | "categories">("posts");
  const [posts, setPosts] = useState<BlogPostItem[]>([]);
  const [categories, setCategories] = useState<BlogCategoryItem[]>([]);

  const [filterType, setFilterType] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [editing, setEditing] = useState<BlogPostItem | null>(null);
  const [modal, setModal] = useState(false);
  const [articleTab, setArticleTab] = useState<"write" | "preview">("write");
  const [showVideoPreview, setShowVideoPreview] = useState(false);
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [form, setForm] = useState<BlogFormState>(() => createInitialForm());

  const contentRef = useRef<HTMLTextAreaElement>(null);

  const loadPosts = async () => {
    const res = await api.get<BlogPostItem[]>("/blog/admin/all?limit=100&sort=order");
    setPosts(res.data);
  };

  const loadCategories = async () => {
    const res = await api.get<BlogCategoryItem[]>("/blog-categories/admin/all");
    setCategories(res.data);
  };

  useEffect(() => {
    loadPosts().catch(() => {});
    loadCategories().catch(() => {});
  }, []);

  const categoryOptions = useMemo(() => {
    const list = categories.map((c) => c.name);
    if (form.category && !list.includes(form.category)) {
      list.push(form.category);
    }
    return list.length > 0 ? list : ["Technology", "Tutorials"];
  }, [categories, form.category]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      const pType = p.contentType || "article";
      if (filterType !== "all" && pType !== filterType) return false;
      if (filterStatus !== "all" && p.status !== filterStatus) return false;
      if (filterCategory !== "all" && p.category !== filterCategory) return false;
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.excerpt.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [posts, filterType, filterStatus, filterCategory, searchQuery]);

  const openNew = (type: PostType = "article") => {
    setEditing(null);
    setArticleTab("write");
    setShowVideoPreview(false);
    setNewPhotoUrl("");
    setForm(createInitialForm(type, categories[0]?.name || "Technology"));
    setModal(true);
  };

  const openEdit = (p: BlogPostItem) => {
    setEditing(p);
    setArticleTab("write");
    setShowVideoPreview(false);
    setNewPhotoUrl("");
    setForm({
      contentType: (p.contentType || "article") as PostType,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      content: p.content || "",
      category: p.category || categories[0]?.name || "Technology",
      tagsText: (p.tags || []).join(", "),
      featuredImage: p.featuredImage || "",
      featured: Boolean(p.featured),
      seoTitle: p.seoTitle || "",
      seoDescription: p.seoDescription || "",
      status: p.status,
      publishedAt: (p.publishedAt || new Date().toISOString()).slice(0, 16),
      videoUrl: p.video?.url || "",
      videoThumbnailUrl: p.video?.thumbnailUrl || "",
      videoDuration: p.video?.duration || "",
      videoCaptionsUrl: p.video?.captionsUrl || "",
      videoCaptionsText: p.video?.captionsText || "",
      galleryLayout: p.galleryLayout || "grid",
      galleryImages: p.galleryImages ? [...p.galleryImages] : [],
    });
    setModal(true);
  };

  const uploadSingleImage = async (
    file: File,
    fieldKey: "featuredImage" | "videoThumbnailUrl" | "inlineArticle"
  ) => {
    setUploadingField(fieldKey);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.upload<{ url: string }>("/admin/upload", fd);
      if (fieldKey === "inlineArticle") {
        insertAroundSelection(`\n![Image caption](${res.data.url})\n`, "");
        onNotify("success", "Image inserted into article");
      } else {
        setForm((prev) => ({ ...prev, [fieldKey]: res.data.url }));
        onNotify("success", "Image uploaded");
      }
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingField(null);
    }
  };

  const uploadVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField("videoUrl");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.upload<{ url: string }>("/admin/upload-video", fd);
      setForm((prev) => ({ ...prev, videoUrl: res.data.url }));
      setShowVideoPreview(true);
      onNotify("success", "Video uploaded successfully");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Video upload failed");
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const uploadSubtitleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField("videoCaptionsUrl");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await api.upload<{ url: string }>("/admin/upload-subtitle", fd);
      setForm((prev) => ({ ...prev, videoCaptionsUrl: res.data.url }));
      onNotify("success", "Captions file uploaded");
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Subtitle upload failed");
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const uploadBatchPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingField("galleryBatch");
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      const res = await api.upload<{ files: Array<{ url: string; originalName: string }> }>(
        "/admin/upload-batch",
        fd
      );
      const nextImgs = res.data.files.map((item) => ({
        url: item.url,
        caption: "",
      }));
      setForm((prev) => ({
        ...prev,
        featuredImage: prev.featuredImage || nextImgs[0]?.url || "",
        galleryImages: [...prev.galleryImages, ...nextImgs],
      }));
      onNotify("success", `${nextImgs.length} photo(s) uploaded`);
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Batch upload failed");
    } finally {
      setUploadingField(null);
      e.target.value = "";
    }
  };

  const addPhotoByUrl = () => {
    const clean = newPhotoUrl.trim();
    if (!clean) return;
    setForm((prev) => ({
      ...prev,
      featuredImage: prev.featuredImage || clean,
      galleryImages: [...prev.galleryImages, { url: clean, caption: "" }],
    }));
    setNewPhotoUrl("");
  };

  const insertAroundSelection = (before: string, after: string) => {
    const el = contentRef.current;
    if (!el) {
      setForm((prev) => ({ ...prev, content: prev.content + before + after }));
      return;
    }
    const start = el.selectionStart ?? form.content.length;
    const end = el.selectionEnd ?? form.content.length;
    const selected = form.content.slice(start, end);
    const updated =
      form.content.slice(0, start) +
      before +
      selected +
      after +
      form.content.slice(end);
    setForm((prev) => ({ ...prev, content: updated }));
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, unknown> = {
      contentType: form.contentType,
      title: form.title,
      ...(form.slug.trim() ? { slug: form.slug.trim() } : {}),
      excerpt: form.excerpt,
      content: form.content,
      category: form.category,
      tags: form.tagsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      featuredImage: form.featuredImage,
      featured: form.featured,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
      status: form.status,
      publishedAt: new Date(form.publishedAt).toISOString(),
      galleryLayout: form.galleryLayout,
      galleryImages: form.galleryImages,
      video: {
        url: form.videoUrl.trim(),
        thumbnailUrl: form.videoThumbnailUrl.trim(),
        duration: form.videoDuration.trim(),
        captionsUrl: form.videoCaptionsUrl.trim(),
        captionsText: form.videoCaptionsText.trim(),
      },
    };

    try {
      if (editing) {
        await api.patch(`/blog/${editing._id}`, payload);
        onNotify("success", "Post updated");
      } else {
        await api.post("/blog", payload);
        onNotify("success", "Post created");
      }
      setModal(false);
      await loadPosts();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to save post");
    }
  };

  const toggleFeatured = async (post: BlogPostItem) => {
    try {
      await api.patch(`/blog/${post._id}`, { featured: !post.featured });
      onNotify("success", post.featured ? "Removed from featured" : "Marked as featured");
      await loadPosts();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to update post");
    }
  };

  const movePost = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= posts.length) return;
    const next = [...posts];
    const [moved] = next.splice(index, 1);
    next.splice(targetIdx, 0, moved);
    try {
      await api.patch("/blog/reorder", {
        orderedIds: next.map((p) => p._id),
      });
      await loadPosts();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Reorder failed");
    }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/blog/${id}`);
      onNotify("success", "Post deleted");
      await loadPosts();
      await onDataChanged();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Sub-Navigation & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
          <button
            type="button"
            onClick={() => setSubTab("posts")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              subTab === "posts"
                ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Posts ({posts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab("categories")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              subTab === "categories"
                ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            <FolderCog className="w-3.5 h-3.5" />
            <span>Categories ({categories.length})</span>
          </button>
        </div>

        {subTab === "posts" && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => openNew("article")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
            >
              <Plus className="w-3.5 h-3.5" /> New Article
            </button>
            <button
              type="button"
              onClick={() => openNew("video")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700"
            >
              <Film className="w-3.5 h-3.5" /> New Video
            </button>
            <button
              type="button"
              onClick={() => openNew("photo")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <Camera className="w-3.5 h-3.5" /> New Photo Post
            </button>
          </div>
        )}
      </div>

      {subTab === "categories" ? (
        <AdminBlogCategoriesManager
          categories={categories}
          onReload={loadCategories}
          onNotify={onNotify}
          onDataChanged={onDataChanged}
        />
      ) : (
        <>
          {/* Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts..."
                className="w-full pl-9 pr-3 py-2 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <option value="all">All Types</option>
              <option value="article">Articles</option>
              <option value="video">Videos</option>
              <option value="photo">Photo Galleries</option>
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 rounded-lg text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>

          {/* Posts List */}
          <div className="space-y-3">
            {filteredPosts.map((post) => {
              const postType = post.contentType || "article";
              const thumb =
                postType === "video"
                  ? post.video?.thumbnailUrl || post.featuredImage
                  : postType === "photo"
                    ? post.featuredImage || post.galleryImages?.[0]?.url
                    : post.featuredImage;
              const origIndex = posts.findIndex((x) => x._id === post._id);

              return (
                <div
                  key={post._id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-400">
                        {postType === "video" ? (
                          <Film className="w-5 h-5" />
                        ) : postType === "photo" ? (
                          <Camera className="w-5 h-5" />
                        ) : (
                          <FileText className="w-5 h-5" />
                        )}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="uppercase font-semibold text-indigo-600 dark:text-sky-400">
                          {postType}
                        </span>
                        <span>·</span>
                        <span>{post.category}</span>
                        <span>·</span>
                        <span className="capitalize font-semibold">{post.status}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="w-3 h-3" /> {post.views ?? 0}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm sm:text-base mt-0.5 truncate">
                        {post.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-1">{post.excerpt}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(post)}
                      title={post.featured ? "Unfeature" : "Mark as featured"}
                      className={`p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${
                        post.featured ? "text-amber-500" : "text-slate-400"
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${post.featured ? "fill-current" : ""}`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePost(origIndex, -1)}
                      disabled={origIndex <= 0}
                      title="Move up"
                      className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => movePost(origIndex, 1)}
                      disabled={origIndex >= posts.length - 1}
                      title="Move down"
                      className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(post)}
                      className="p-2 rounded hover:bg-slate-200 dark:hover:bg-slate-800"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(post._id)}
                      className="p-2 rounded hover:bg-red-500/10 text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            {filteredPosts.length === 0 && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8 text-center text-sm text-slate-500">
                No blog posts match your filters.
              </div>
            )}
          </div>
        </>
      )}

      {/* ==================== MULTIMEDIA POST EDITOR MODAL ==================== */}
      {modal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="max-w-3xl w-full max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-lg font-bold">
                {editing ? "Edit Post" : "Create Multimedia Post"}
              </h3>
              <button type="button" onClick={() => setModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={save} className="space-y-4">
              {/* Content Type Switcher */}
              <div className="grid grid-cols-3 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                {(
                  [
                    { id: "article", label: "Written Article", Icon: FileText },
                    { id: "video", label: "Video Post", Icon: Film },
                    { id: "photo", label: "Photo Post", Icon: Camera },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, contentType: id }))}
                    className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      form.contentType === id
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-900"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* Title & Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Title *</label>
                  <input
                    required
                    placeholder="Post title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Slug (optional)
                  </label>
                  <input
                    placeholder="auto-generated-from-title"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
              </div>

              {/* Category, Status, Publish Date */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  >
                    {categoryOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as "draft" | "published" | "scheduled",
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Publish Date</label>
                  <input
                    type="datetime-local"
                    value={form.publishedAt}
                    onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
              </div>

              {/* Excerpt / Summary */}
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Summary / Short Description *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Concise description shown on blog cards and previews"
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              {/* VIDEO POST FIELDS */}
              {form.contentType === "video" && (
                <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      Video Source &amp; Metadata
                    </span>
                    {form.videoUrl && (
                      <button
                        type="button"
                        onClick={() => setShowVideoPreview((v) => !v)}
                        className="text-xs font-semibold text-indigo-600 dark:text-sky-400 hover:underline"
                      >
                        {showVideoPreview ? "Hide Preview" : "Preview Video"}
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      MP4 / WebM Upload or Video URL (MP4, YouTube, Vimeo) *
                    </label>
                    <div className="flex gap-2">
                      <input
                        required
                        placeholder="/uploads/video.mp4 or https://youtube.com/watch?v=..."
                        value={form.videoUrl}
                        onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                        className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingField === "videoUrl" ? "Uploading..." : "Upload MP4"}
                        </span>
                        <input
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime,video/ogg"
                          onChange={uploadVideoFile}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold mb-1">
                        Video Thumbnail
                      </label>
                      <div className="flex gap-2">
                        <input
                          placeholder="Thumbnail URL or upload"
                          value={form.videoThumbnailUrl}
                          onChange={(e) =>
                            setForm({ ...form, videoThumbnailUrl: e.target.value })
                          }
                          className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {uploadingField === "videoThumbnailUrl" ? "..." : "Upload"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) uploadSingleImage(file, "videoThumbnailUrl");
                              e.target.value = "";
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Duration (e.g. 04:30)
                      </label>
                      <input
                        placeholder="04:30"
                        value={form.videoDuration}
                        onChange={(e) =>
                          setForm({ ...form, videoDuration: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Subtitles / Captions File (.vtt / .srt)
                      </label>
                      <div className="flex gap-2">
                        <input
                          placeholder="Captions file URL"
                          value={form.videoCaptionsUrl}
                          onChange={(e) =>
                            setForm({ ...form, videoCaptionsUrl: e.target.value })
                          }
                          className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {uploadingField === "videoCaptionsUrl" ? "..." : "VTT"}
                          </span>
                          <input
                            type="file"
                            accept=".vtt,.srt,.txt"
                            onChange={uploadSubtitleFile}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Inline Captions / Transcript
                      </label>
                      <input
                        placeholder="Optional short transcript or key notes"
                        value={form.videoCaptionsText}
                        onChange={(e) =>
                          setForm({ ...form, videoCaptionsText: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                      />
                    </div>
                  </div>

                  {showVideoPreview && form.videoUrl && (
                    <div className="pt-2">
                      <VideoPlayer
                        url={form.videoUrl}
                        title={form.title || "Video Preview"}
                        thumbnailUrl={form.videoThumbnailUrl || form.featuredImage}
                        duration={form.videoDuration}
                        captionsUrl={form.videoCaptionsUrl}
                        captionsText={form.videoCaptionsText}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* PHOTO POST FIELDS */}
              {form.contentType === "photo" && (
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      Photo Gallery ({form.galleryImages.length} photos)
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Layout:</span>
                      <select
                        value={form.galleryLayout}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            galleryLayout: e.target.value as "grid" | "masonry" | "carousel",
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-semibold"
                      >
                        <option value="grid">Grid</option>
                        <option value="masonry">Masonry</option>
                        <option value="carousel">Carousel</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingField === "galleryBatch"
                          ? "Uploading..."
                          : "Upload Multiple Photos"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={uploadBatchPhotos}
                        className="hidden"
                      />
                    </label>
                    <div className="flex-1 flex gap-2">
                      <input
                        placeholder="Or paste photo URL..."
                        value={newPhotoUrl}
                        onChange={(e) => setNewPhotoUrl(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs"
                      />
                      <button
                        type="button"
                        onClick={addPhotoByUrl}
                        className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                      >
                        Add URL
                      </button>
                    </div>
                  </div>

                  {form.galleryImages.length > 0 && (
                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {form.galleryImages.map((img, idx) => (
                        <div
                          key={`${img.url}-${idx}`}
                          className="flex items-center gap-2.5 p-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                        >
                          <img
                            src={img.url}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-14 h-10 rounded object-cover shrink-0"
                          />
                          <input
                            placeholder="Photo caption (optional)"
                            value={img.caption || ""}
                            onChange={(e) => {
                              const next = [...form.galleryImages];
                              next[idx] = { ...next[idx], caption: e.target.value };
                              setForm({ ...form, galleryImages: next });
                            }}
                            className="flex-1 px-2.5 py-1.5 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (idx === 0) return;
                              const next = [...form.galleryImages];
                              const [m] = next.splice(idx, 1);
                              next.splice(idx - 1, 0, m);
                              setForm({ ...form, galleryImages: next });
                            }}
                            disabled={idx === 0}
                            className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                galleryImages: form.galleryImages.filter((_, i) => i !== idx),
                              })
                            }
                            className="p-1 rounded text-red-500 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ARTICLE / STORY CONTENT WITH RICH TOOLBAR */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold">
                    {form.contentType === "article"
                      ? "Article Body *"
                      : "Additional Story / Notes (optional)"}
                  </label>
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">
                    <button
                      type="button"
                      onClick={() => setArticleTab("write")}
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        articleTab === "write"
                          ? "bg-white dark:bg-slate-900 shadow-sm"
                          : "text-slate-500"
                      }`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setArticleTab("preview")}
                      className={`px-2.5 py-1 rounded-md font-semibold ${
                        articleTab === "preview"
                          ? "bg-white dark:bg-slate-900 shadow-sm"
                          : "text-slate-500"
                      }`}
                    >
                      Preview
                    </button>
                  </div>
                </div>

                {articleTab === "write" ? (
                  <>
                    <div className="flex flex-wrap items-center gap-1 p-1.5 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => insertAroundSelection("\n## ", "")}
                        title="Heading 2"
                        className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-800"
                      >
                        <Heading2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertAroundSelection("\n### ", "")}
                        title="Heading 3"
                        className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-800"
                      >
                        <Heading3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertAroundSelection("**", "**")}
                        title="Bold"
                        className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-800"
                      >
                        <Bold className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertAroundSelection("*", "*")}
                        title="Italic"
                        className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-800"
                      >
                        <Italic className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertAroundSelection("\n- ", "")}
                        title="Bullet List"
                        className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-800"
                      >
                        <List className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertAroundSelection("\n1. ", "")}
                        title="Numbered List"
                        className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-800"
                      >
                        <ListOrdered className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertAroundSelection("\n> ", "")}
                        title="Quote"
                        className="p-1.5 rounded hover:bg-white dark:hover:bg-slate-800"
                      >
                        <Quote className="w-3.5 h-3.5" />
                      </button>
                      <label
                        title="Upload and insert inline image"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-white dark:hover:bg-slate-800 text-xs font-medium cursor-pointer ml-auto"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>
                          {uploadingField === "inlineArticle" ? "..." : "Insert Image"}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) uploadSingleImage(file, "inlineArticle");
                            e.target.value = "";
                          }}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <textarea
                      ref={contentRef}
                      required={form.contentType === "article"}
                      rows={form.contentType === "article" ? 8 : 3}
                      placeholder={
                        form.contentType === "article"
                          ? "Write your article using headings (##), lists (- / 1.), quotes (>), **bold**, and inline images..."
                          : "Optional background story or detailed notes..."
                      }
                      value={form.content}
                      onChange={(e) => setForm({ ...form, content: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-mono"
                    />
                  </>
                ) : (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 min-h-[160px]">
                    {form.content.trim() ? (
                      <SafeArticleContent content={form.content} />
                    ) : (
                      <p className="text-xs text-slate-400">Nothing to preview yet.</p>
                    )}
                  </div>
                )}
              </div>

              {/* Cover Image + Tags + Featured */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Cover / Featured Image
                  </label>
                  <div className="flex gap-2">
                    <input
                      placeholder="Cover image URL or upload"
                      value={form.featuredImage}
                      onChange={(e) =>
                        setForm({ ...form, featuredImage: e.target.value })
                      }
                      className="flex-1 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingField === "featuredImage" ? "..." : "Upload"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) uploadSingleImage(file, "featuredImage");
                          e.target.value = "";
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    placeholder="TypeScript, Vlog, Travel"
                    value={form.tagsText}
                    onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  placeholder="SEO Title (optional)"
                  value={form.seoTitle}
                  onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
                <input
                  placeholder="SEO Description (optional)"
                  value={form.seoDescription}
                  onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="rounded border-slate-300"
                  />
                  <span>Highlight in Featured Spotlight</span>
                </label>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModal(false)}
                    className="px-4 py-2 rounded-lg text-sm border border-slate-300 dark:border-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
                  >
                    {editing ? "Update Post" : "Publish Post"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== MESSAGES INBOX PANEL ==================== */
interface MessageRecord {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "unread" | "read" | "replied" | "archived";
  emailJsDelivered?: boolean;
  createdAt?: string;
}

export function AdminMessagesPanel({
  onNotify,
}: {
  onNotify: (t: "success" | "error", m: string) => void;
}) {
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const load = async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    if (search.trim()) params.set("search", search.trim());
    const res = await api.get<MessageRecord[]>(`/messages?${params.toString()}`);
    setMessages(res.data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [statusFilter]);

  const updateStatus = async (id: string, status: MessageRecord["status"]) => {
    try {
      await api.patch(`/messages/${id}/status`, { status });
      onNotify("success", `Marked as ${status}`);
      await load();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const remove = async (id: string) => {
    try {
      await api.delete(`/messages/${id}`);
      onNotify("success", "Message deleted");
      await load();
    } catch (err) {
      onNotify("error", err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && load()}
              placeholder="Search sender or subject..."
              className="pl-9 pr-3 py-2 rounded-lg text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            />
          </div>
          <button
            type="button"
            onClick={load}
            className="px-3 py-2 rounded-lg text-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            Search
          </button>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        >
          <option value="all">All Messages</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-10 text-center text-sm text-slate-500">
          No messages found.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div
              key={m._id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">
                    {m.subject || "Portfolio Inquiry"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    From {m.name} ({m.email})
                    {m.createdAt ? ` · ${new Date(m.createdAt).toLocaleString()}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={m.status}
                    onChange={(e) =>
                      updateStatus(m._id, e.target.value as MessageRecord["status"])
                    }
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                  >
                    <option value="unread">Unread</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => updateStatus(m._id, m.status === "unread" ? "read" : "unread")}
                    title={m.status === "unread" ? "Mark read" : "Mark unread"}
                    className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-800"
                  >
                    {m.status === "unread" ? (
                      <MailOpen className="w-4 h-4 text-indigo-500" />
                    ) : (
                      <Mail className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(m._id)}
                    className="p-1.5 rounded hover:bg-red-500/10 text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
