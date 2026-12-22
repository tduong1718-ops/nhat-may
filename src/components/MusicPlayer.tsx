import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ChevronDown,
  ChevronUp,
  ListMusic,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface MusicTrack {
  id: string;
  embedSrc: string;
  label: string;
}

const PLAYLIST: MusicTrack[] = [
  {
    id: 'IqWU1mZI_VA',
    embedSrc: 'https://www.youtube.com/embed/IqWU1mZI_VA?si=XUo_AfC-qiXqRSUw',
    label: 'Khúc Nhạc I',
  },
  {
    id: 'x-QghL7ntSg',
    embedSrc: 'https://www.youtube.com/embed/x-QghL7ntSg?si=SP9APUA27jRvLN-V',
    label: 'Khúc Nhạc II',
  },
  {
    id: 'YQ-qToZUybM',
    embedSrc: 'https://www.youtube.com/embed/YQ-qToZUybM?si=5BZxBXIlbBG_Hpq5',
    label: 'Khúc Nhạc III',
  },
  {
    id: 'Rif-RTvmmss',
    embedSrc: 'https://www.youtube.com/embed/Rif-RTvmmss?si=iQdkXS6Ohr8fKWQV',
    label: 'Khúc Nhạc IV',
  },
];

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  loadVideoById: (videoId: string) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getVideoData?: () => { title?: string; video_id?: string };
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement,
    options: {
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (ev: { target: YTPlayerInstance }) => void;
        onStateChange?: (ev: { data: number; target: YTPlayerInstance }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

export function MusicPlayer() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [trackTitles, setTrackTitles] = useState<Record<string, string>>({});

  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const currentIndexRef = useRef(0);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  const selectTrack = useCallback((index: number, autoplay = true) => {
    const safeIdx = ((index % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
    currentIndexRef.current = safeIdx;
    setCurrentIndex(safeIdx);
    const track = PLAYLIST[safeIdx];
    if (playerRef.current && autoplay) {
      playerRef.current.loadVideoById(track.id);
      setIsPlaying(true);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const initPlayer = () => {
      if (isCancelled || !playerHostRef.current || !window.YT?.Player || playerRef.current) {
        return;
      }

      playerRef.current = new window.YT.Player(playerHostRef.current, {
        videoId: PLAYLIST[0].id,
        playerVars: {
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (ev) => {
            if (isCancelled) return;
            setIsReady(true);
            ev.target.setVolume(65);
            const data = ev.target.getVideoData?.();
            if (data?.title && data?.video_id) {
              setTrackTitles((prev) => ({
                ...prev,
                [data.video_id as string]: data.title as string,
              }));
            }
          },
          onStateChange: (ev) => {
            if (isCancelled) return;
            const state = ev.data;
            // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
            if (state === 1) {
              setIsPlaying(true);
              const data = ev.target.getVideoData?.();
              if (data?.title && data?.video_id) {
                setTrackTitles((prev) => ({
                  ...prev,
                  [data.video_id as string]: data.title as string,
                }));
              }
            } else if (state === 2) {
              setIsPlaying(false);
            } else if (state === 0) {
              const nextIdx = (currentIndexRef.current + 1) % PLAYLIST.length;
              selectTrack(nextIdx, true);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        initPlayer();
      };

      const existingScript = document.querySelector<HTMLScriptElement>(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        document.head.appendChild(tag);
      }
    }

    return () => {
      isCancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, [selectTrack]);

  const handleTogglePlay = () => {
    if (!playerRef.current || !isReady) {
      setIsExpanded(true);
      return;
    }
    if (isPlaying) {
      playerRef.current.pauseVideo();
      setIsPlaying(false);
    } else {
      playerRef.current.playVideo();
      setIsPlaying(true);
    }
  };

  const handleToggleMute = () => {
    if (!playerRef.current) return;
    if (isMuted) {
      playerRef.current.unMute();
      setIsMuted(false);
    } else {
      playerRef.current.mute();
      setIsMuted(true);
    }
  };

  const activeTrack = PLAYLIST[currentIndex];
  const displayTitle = trackTitles[activeTrack.id] || `${activeTrack.label} · Salon Vinyl`;

  return (
    <aside
      aria-label="Hộp nhạc Rêve Interdit"
      className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-2"
    >
      {/* Compact Expanded Playlist & Embedded Player Card (kept mounted so playback never drops) */}
      <motion.div
        initial={false}
        animate={
          isExpanded
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: 8, scale: 0.96 }
        }
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden={!isExpanded}
        className={
          isExpanded
            ? 'w-[calc(100vw-1.5rem)] max-w-[272px] sm:w-[278px] origin-bottom-right rounded-md border border-[#D4AEC0] bg-[#FFF8FB]/[0.98] shadow-[0_14px_34px_rgba(110,60,82,0.2)] md:backdrop-blur-xs overflow-hidden'
            : 'pointer-events-none fixed bottom-0 right-0 h-px w-px overflow-hidden opacity-0'
        }
      >
        {/* Slim Header Strip with Prev / Mute / Collapse */}
        <div className="flex items-center justify-between gap-1 border-b border-[#E6C9D5] bg-[#FAEDF2] px-3 py-1.5">
          <div className="flex items-center gap-1.5 text-[#452836] min-w-0">
            <ListMusic className="w-3 h-3 shrink-0 text-[#8B576D]" />
            <span className="truncate text-[9.5px] uppercase tracking-[0.2em] font-medium text-[#7A4D61]">
              Hộp Nhạc · 0{currentIndex + 1}/0{PLAYLIST.length}
            </span>
          </div>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => selectTrack(currentIndex - 1, true)}
              aria-label="Bài trước"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#7A4D61] hover:bg-[#F2DCE6] hover:text-[#452836] transition-colors cursor-pointer"
            >
              <SkipBack className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#7A4D61] hover:bg-[#F2DCE6] hover:text-[#452836] transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
            </button>
            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              aria-label="Thu gọn hộp nhạc"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#7A4D61] hover:bg-[#F2DCE6] hover:text-[#452836] transition-colors cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Compact YouTube Player Frame */}
        <div className="bg-[#6B4154] p-1.5">
          <div className="relative aspect-video w-full overflow-hidden rounded-[2px] border border-[#EBCBD8]/45 bg-[#523040]">
            <div ref={playerHostRef} className="h-full w-full" />
          </div>
        </div>

        {/* Sleek 4-Track Playlist */}
        <div className="divide-y divide-[#EED8E1] max-h-40 overflow-y-auto">
          {PLAYLIST.map((track, idx) => {
            const isCurrent = idx === currentIndex;
            const title = trackTitles[track.id] || track.label;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => selectTrack(idx, true)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 text-left transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-[#F5E0E9] text-[#452836]'
                    : 'bg-transparent text-[#7A4D61] hover:bg-[#FBEFF4] hover:text-[#452836]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-serif italic text-[11px] tabular-nums shrink-0 text-[#9B5B77]">
                    0{idx + 1}
                  </span>
                  <span className="truncate text-[11.5px] font-medium">{title}</span>
                </div>
                {isCurrent && (
                  <span className="shrink-0 text-[9px] uppercase tracking-[0.14em] font-medium text-[#8B4D68]">
                    {isPlaying ? 'Phát' : 'Chọn'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Mini Floating Music Pill */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-center gap-1 rounded-full border border-[#D4AEC0] bg-[#FFF8FB]/[0.98] pl-1 pr-1 py-1 shadow-[0_8px_22px_rgba(110,60,82,0.16)] md:backdrop-blur-xs"
      >
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc'}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#7A4A60] text-[#FFFFFF] hover:bg-[#965C76] active:scale-95 transition-all cursor-pointer"
        >
          {isPlaying ? (
            <Pause className="w-3 h-3" />
          ) : (
            <Play className="w-3 h-3 translate-x-[0.5px]" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex items-center gap-1.5 px-1 text-left max-w-[88px] sm:max-w-[122px] cursor-pointer group"
          aria-expanded={isExpanded}
          aria-label="Mở danh sách nhạc"
        >
          <Music
            className={`w-3 h-3 shrink-0 text-[#9B5B77] ${
              isPlaying ? 'animate-pulse' : ''
            }`}
          />
          <span className="truncate text-[10.5px] font-medium text-[#452836] group-hover:text-[#8B4D68] transition-colors">
            {displayTitle}
          </span>
        </button>

        <div className="flex items-center border-l border-[#E6C9D5] pl-0.5">
          <button
            type="button"
            onClick={() => selectTrack(currentIndex + 1, true)}
            aria-label="Bài tiếp theo"
            className="inline-flex h-6.5 w-6.5 items-center justify-center rounded-full text-[#7A4D61] hover:bg-[#F5E0E9] hover:text-[#452836] transition-colors cursor-pointer"
          >
            <SkipForward className="w-3 h-3" />
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-label={isExpanded ? 'Thu gọn danh sách nhạc' : 'Mở danh sách nhạc'}
            className="inline-flex h-6.5 w-6.5 items-center justify-center rounded-full text-[#7A4D61] hover:bg-[#F5E0E9] hover:text-[#452836] transition-colors cursor-pointer"
          >
            {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          </button>
        </div>
      </motion.div>
    </aside>
  );
}
