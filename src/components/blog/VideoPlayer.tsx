import { useEffect, useMemo, useRef, useState } from "react";
import {
  Captions,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

interface VideoPlayerProps {
  url: string;
  title: string;
  thumbnailUrl?: string;
  duration?: string;
  captionsUrl?: string;
  captionsText?: string;
  provider?: "upload" | "mp4" | "youtube" | "vimeo" | "external";
}

function getYouTubeId(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/shorts/")) {
        return parsed.pathname.split("/")[2] || null;
      }
      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.split("/")[2] || null;
      }
      return parsed.searchParams.get("v");
    }
    return null;
  } catch {
    return null;
  }
}

function getVimeoId(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (!parsed.hostname.includes("vimeo.com")) return null;
    const parts = parsed.pathname.split("/").filter(Boolean);
    return parts[parts.length - 1] || null;
  } catch {
    return null;
  }
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export default function VideoPlayer({
  url,
  title,
  thumbnailUrl,
  duration,
  captionsUrl,
  captionsText,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [embedStarted, setEmbedStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalTime, setTotalTime] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [showCaptions, setShowCaptions] = useState(Boolean(captionsUrl || captionsText));

  const ytId = useMemo(() => getYouTubeId(url), [url]);
  const vimeoId = useMemo(() => (ytId ? null : getVimeoId(url)), [url, ytId]);

  useEffect(() => {
    const onFsChange = () => {
      setFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  if (!url) {
    return (
      <div className="aspect-video w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 flex items-center justify-center text-sm text-slate-500">
        Video source unavailable
      </div>
    );
  }

  // Embedded YouTube or Vimeo player with lazy poster click-to-play facade (no autoplay with sound on load)
  if (ytId || vimeoId) {
    const fallbackThumb =
      thumbnailUrl ||
      (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : "");

    const embedSrc = ytId
      ? `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0`
      : `https://player.vimeo.com/video/${vimeoId}?autoplay=1`;

    return (
      <div className="space-y-3">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 shadow-xl">
          {!embedStarted ? (
            <button
              type="button"
              onClick={() => setEmbedStarted(true)}
              aria-label={`Play video: ${title}`}
              className="group relative w-full h-full flex items-center justify-center text-left"
            >
              {fallbackThumb ? (
                <img
                  src={fallbackThumb}
                  alt={title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-[1.02] transition-transform duration-500"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950" />
              )}
              <div className="absolute inset-0 bg-black/35 group-hover:bg-black/25 transition-colors" />
              <div className="relative z-10 w-16 h-16 rounded-full bg-indigo-600/95 text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform">
                <Play className="w-7 h-7 fill-current ml-0.5" />
              </div>
              {duration ? (
                <span className="absolute bottom-3 right-3 z-10 px-2.5 py-1 rounded-md bg-black/75 text-white text-xs font-medium">
                  {duration}
                </span>
              ) : null}
            </button>
          ) : (
            <iframe
              src={embedSrc}
              title={title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          )}
        </div>
        {captionsText && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line">
            <span className="font-semibold text-slate-900 dark:text-white block mb-1">
              Captions / Transcript
            </span>
            {captionsText}
          </div>
        )}
      </div>
    );
  }

  // Native HTML5 MP4 / WebM / Uploaded video with responsive custom controls
  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPlaying(true);
      setHasStarted(true);
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setMuted(vid.muted);
  };

  const handleVolumeChange = (nextVol: number) => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.volume = nextVol;
    vid.muted = nextVol === 0;
    setVolume(nextVol);
    setMuted(nextVol === 0);
  };

  const handleSeek = (nextTime: number) => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        className="group relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-black shadow-xl select-none"
      >
        <video
          ref={videoRef}
          src={url}
          poster={thumbnailUrl || undefined}
          preload="metadata"
          playsInline
          onClick={togglePlay}
          onPlay={() => {
            setPlaying(true);
            setHasStarted(true);
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setTotalTime(e.currentTarget.duration || 0)}
          className="w-full h-full object-contain cursor-pointer"
        >
          {captionsUrl ? (
            <track
              kind="captions"
              src={captionsUrl}
              label="Captions"
              default={showCaptions}
            />
          ) : null}
        </video>

        {/* Poster Play Overlay before first play */}
        {!hasStarted && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={`Play video: ${title}`}
            className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/20 transition-colors"
          >
            <div className="w-16 h-16 rounded-full bg-indigo-600/95 text-white flex items-center justify-center shadow-2xl hover:scale-110 transition-transform">
              <Play className="w-7 h-7 fill-current ml-0.5" />
            </div>
            {duration ? (
              <span className="absolute bottom-14 right-4 px-2.5 py-1 rounded-md bg-black/75 text-white text-xs font-medium">
                {duration}
              </span>
            ) : null}
          </button>
        )}

        {/* Controls Bar */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 sm:px-4 pt-8 pb-3 flex flex-col gap-2">
          <input
            type="range"
            min={0}
            max={totalTime || 100}
            step={0.1}
            value={Math.min(currentTime, totalTime || 100)}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-label="Seek video playback"
            className="w-full h-1.5 accent-indigo-500 cursor-pointer"
          />

          <div className="flex items-center justify-between gap-2 text-white">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "Pause video" : "Play video"}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
              >
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  aria-label="Volume"
                  className="hidden sm:block w-16 h-1 accent-indigo-400 cursor-pointer"
                />
              </div>

              <span className="text-[11px] sm:text-xs font-mono text-white/85">
                {formatSeconds(currentTime)} / {totalTime ? formatSeconds(totalTime) : duration || "0:00"}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {(captionsUrl || captionsText) && (
                <button
                  type="button"
                  onClick={() => {
                    const next = !showCaptions;
                    setShowCaptions(next);
                    const track = videoRef.current?.textTracks?.[0];
                    if (track) track.mode = next ? "showing" : "hidden";
                  }}
                  aria-label="Toggle captions"
                  className={`p-1.5 rounded-lg transition-colors ${
                    showCaptions ? "bg-indigo-600 text-white" : "hover:bg-white/15 text-white/80"
                  }`}
                >
                  <Captions className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                className="p-1.5 rounded-lg hover:bg-white/15 transition-colors"
              >
                {fullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showCaptions && captionsText && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line">
          <span className="font-semibold text-slate-900 dark:text-white block mb-1">
            Captions / Transcript
          </span>
          {captionsText}
        </div>
      )}
    </div>
  );
}
