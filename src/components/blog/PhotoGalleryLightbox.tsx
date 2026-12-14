import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { BlogGalleryImage } from "@/context/PortfolioContext";

interface PhotoGalleryLightboxProps {
  images: BlogGalleryImage[];
  layout?: "grid" | "masonry" | "carousel";
  postTitle: string;
}

export default function PhotoGalleryLightbox({
  images,
  layout = "grid",
  postTitle,
}: PhotoGalleryLightboxProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [carouselIdx, setCarouselIdx] = useState(0);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") {
        setLightboxIdx((curr) =>
          curr === null ? null : (curr + 1) % images.length
        );
      }
      if (e.key === "ArrowLeft") {
        setLightboxIdx((curr) =>
          curr === null ? null : (curr - 1 + images.length) % images.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx, images.length]);

  if (!images || images.length === 0) return null;

  return (
    <>
      {layout === "carousel" ? (
        <div className="space-y-3">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950">
            <img
              src={images[carouselIdx]?.url}
              alt={images[carouselIdx]?.caption || postTitle}
              referrerPolicy="no-referrer"
              onClick={() => setLightboxIdx(carouselIdx)}
              className="w-full h-full object-contain cursor-zoom-in"
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIdx((c) => (c - 1 + images.length) % images.length)
                  }
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black/85"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCarouselIdx((c) => (c + 1) % images.length)}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 text-white flex items-center justify-center hover:bg-black/85"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setLightboxIdx(carouselIdx)}
              aria-label="Open full lightbox"
              className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-black/70 text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-black/85"
            >
              <Expand className="w-3.5 h-3.5" />
              <span>
                {carouselIdx + 1} / {images.length}
              </span>
            </button>
          </div>
          {images[carouselIdx]?.caption ? (
            <p className="text-sm text-center text-slate-600 dark:text-slate-300">
              {images[carouselIdx].caption}
            </p>
          ) : null}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setCarouselIdx(idx)}
                  className={`relative w-20 h-14 shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                    idx === carouselIdx
                      ? "border-indigo-500 scale-[1.03]"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.caption || `Photo ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : layout === "masonry" ? (
        <div className="columns-1 sm:columns-2 gap-4 space-y-4">
          {images.map((img, idx) => (
            <figure
              key={`${img.url}-${idx}`}
              onClick={() => setLightboxIdx(idx)}
              className="break-inside-avoid group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-zoom-in"
            >
              <img
                src={img.url}
                alt={img.caption || `${postTitle} ${idx + 1}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
              {img.caption ? (
                <figcaption className="px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                  {img.caption}
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {images.map((img, idx) => (
            <figure
              key={`${img.url}-${idx}`}
              onClick={() => setLightboxIdx(idx)}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 cursor-zoom-in"
            >
              <div className="aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-950">
                <img
                  src={img.url}
                  alt={img.caption || `${postTitle} ${idx + 1}`}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              {img.caption ? (
                <figcaption className="px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                  {img.caption}
                </figcaption>
              ) : null}
            </figure>
          ))}
        </div>
      )}

      {/* Interactive Lightbox Modal */}
      {lightboxIdx !== null && images[lightboxIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="flex items-center justify-between text-white">
            <span className="text-xs font-medium text-white/75">
              {lightboxIdx + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {images.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((c) =>
                    c === null ? 0 : (c - 1 + images.length) % images.length
                  )
                }
                aria-label="Previous photo"
                className="absolute left-1 sm:left-4 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <img
              src={images[lightboxIdx].url}
              alt={images[lightboxIdx].caption || postTitle}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain rounded-lg"
            />

            {images.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setLightboxIdx((c) =>
                    c === null ? 0 : (c + 1) % images.length
                  )
                }
                aria-label="Next photo"
                className="absolute right-1 sm:right-4 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="text-center space-y-2" onClick={(e) => e.stopPropagation()}>
            {images[lightboxIdx].caption ? (
              <p className="text-sm text-white/90">{images[lightboxIdx].caption}</p>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}
