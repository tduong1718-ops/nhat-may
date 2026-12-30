import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Eye,
  KeyRound,
  Lock,
  MessageSquareQuote,
  Search,
  Unlock,
  X,
} from 'lucide-react';
import type { SalonPage } from '../App';
import { MUSES, MuseProfile } from '../data/salonData';
import { incrementMuseView } from '../lib/salonStore';
import {
  BlingSparkle,
  BotanicalCollageOverlay,
  BrassPaperclip,
  CalligraphyOverlay,
  CoquettePortraitFrame,
  LocketHeart,
  OrganzaRibbonDivider,
  PearlStrand,
  PinkFloralLaceEdge,
  PinkLinenSwatch,
  PressedFlowerSprig,
  RuffleLaceTrim,
  SatinBowBadge,
  VeiledCameoPlate,
  WashiTape,
  WaxSeal,
} from './Ornaments';

interface MusesArchiveProps {
  onNavigate: (page: SalonPage) => void;
  viewCounts: Record<string, number>;
  onOptimisticViewIncrement: (museId: string) => void;
  initialMuseId?: string | null;
  onConsumeInitialMuse?: () => void;
  unlockedMuseIds: Record<string, boolean>;
  onUnlockMuse: (museId: string) => void;
}

type DossierTab = 'backstory' | 'firstMessage';

function formatViewCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(count);
}

function normalizeVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

function normalizePassAnswer(text: string): string {
  return text
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .trim()
    .replace(/^[.,!?;:'"“”‘’]+|[.,!?;:'"“”‘’]+$/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function renderInlineText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#452836]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-[#643A4E]">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MusesArchive({
  onNavigate,
  viewCounts,
  onOptimisticViewIncrement,
  initialMuseId,
  onConsumeInitialMuse,
  unlockedMuseIds,
  onUnlockMuse,
}: MusesArchiveProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuse, setSelectedMuse] = useState<MuseProfile | null>(null);
  const [modalTab, setModalTab] = useState<DossierTab>('backstory');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [isPassPromptOpen, setIsPassPromptOpen] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState<string | null>(null);
  const [passShakeKey, setPassShakeKey] = useState(0);
  const passInputRef = useRef<HTMLInputElement | null>(null);

  const isCurrentUnlocked = Boolean(selectedMuse && unlockedMuseIds[selectedMuse.id]);

  // Clean up any legacy unlock flag so no browser keeps a shared unlock state
  useEffect(() => {
    try {
      sessionStorage.removeItem('reve_interdit_unlocked_muses_v1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const visibleMuses = useMemo(() => {
    const normalizedQuery = normalizeVietnamese(searchQuery);
    if (!normalizedQuery) return MUSES;

    return MUSES.filter((muse) => {
      const searchableChunks = [
        muse.name,
        muse.slogan,
        muse.tags.join(' '),
        muse.backstory.join(' '),
        muse.firstMessage.join(' '),
      ];
      return searchableChunks.some((chunk) =>
        normalizeVietnamese(chunk).includes(normalizedQuery)
      );
    });
  }, [searchQuery]);

  const openDossier = (muse: MuseProfile, initialTab: DossierTab = 'backstory') => {
    onOptimisticViewIncrement(muse.id);
    void incrementMuseView(muse.id).catch(() => {
      // Error logged via handleFirestoreError
    });
    const resolvedTab = muse.backstory.length === 0 ? 'firstMessage' : initialTab;
    setModalTab(resolvedTab);
    setSelectedMuse(muse);
    setIsPassPromptOpen(false);
    setPassInput('');
    setPassError(null);
  };

  useEffect(() => {
    if (!initialMuseId) return;
    const found = MUSES.find((muse) => muse.id === initialMuseId);
    if (found) {
      openDossier(found, 'backstory');
    }
    onConsumeInitialMuse?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMuseId]);

  const closeDossier = () => {
    setSelectedMuse(null);
    setIsPassPromptOpen(false);
    setPassInput('');
    setPassError(null);
  };

  useEffect(() => {
    if (isPassPromptOpen) {
      const timer = window.setTimeout(() => {
        passInputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [isPassPromptOpen]);

  const handlePassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMuse?.passAnswer) return;
    const normalizedInput = normalizePassAnswer(passInput);
    const normalizedAnswer = normalizePassAnswer(selectedMuse.passAnswer);

    if (!normalizedInput) {
      setPassError('Nhập đáp án trước nha');
      setPassShakeKey((k) => k + 1);
      passInputRef.current?.focus();
      return;
    }

    if (normalizedInput === normalizedAnswer) {
      onUnlockMuse(selectedMuse.id);
      setPassInput('');
      setPassError(null);
      setIsPassPromptOpen(false);
    } else {
      setPassError('Chưa đúng, thử lại nha');
      setPassShakeKey((k) => k + 1);
      passInputRef.current?.focus();
    }
  };

  useEffect(() => {
    if (!selectedMuse) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPassPromptOpen) {
          setIsPassPromptOpen(false);
          setPassError(null);
        } else {
          closeDossier();
        }
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedMuse, isPassPromptOpen]);

  return (
    <section
      id="muses"
      className="relative overflow-x-clip mx-auto max-w-6xl px-3.5 sm:px-6 lg:px-8 pt-7 pb-16 sm:pt-14 sm:pb-24"
    >
      {/* Page Header */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6 sm:gap-8 mb-8 sm:mb-10">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] font-semibold text-[#8B526B] mb-3">
            <span>Hồ Sơ Nhân Vật</span>
            <span aria-hidden="true">·</span>
            <span>Character Archive</span>
          </p>
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-[0.06em] text-[#452836]">
              The Muses
            </h1>
            <SatinBowBadge size="sm" className="-mt-1" />
          </div>
          <p className="mt-3.5 text-[15px] leading-relaxed text-[#6E4558]">
            Kho lưu trữ hồ sơ nhân vật của Nhật &amp; Mây.
          </p>
        </div>

        {/* Clean Archive Counter */}
        <div className="inline-flex items-center gap-2.5 self-start md:self-auto border-b border-[#CFA6B7] pb-2 text-[11px] uppercase tracking-[0.22em] text-[#6E4558]">
          <span className="tabular-nums font-semibold text-[#452836]">
            {String(MUSES.length).padStart(2, '0')}
          </span>
          <span>Hồ Sơ Lưu Trữ</span>
        </div>
      </div>

      {/* Character Search Bar */}
      <div className="relative z-10 mb-8 sm:mb-12">
        <div className="mx-auto max-w-2xl rounded-sm border border-[#CFA6B7] bg-[#FFF9FB] px-3.5 sm:px-4 py-2 sm:py-2.5 shadow-[0_6px_18px_rgba(110,60,82,0.08)] flex items-center gap-2.5 sm:gap-3 focus-within:border-[#8B4D68] transition-colors">
          <Search className="w-4 h-4 shrink-0 text-[#8B526B]" aria-hidden="true" />
          <label htmlFor="character-search-input" className="sr-only">
            Tìm kiếm nhân vật theo tên, tag hoặc nội dung
          </label>
          <input
            id="character-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên, tag (vd: 3P, tâm cơ, r18)..."
            className="w-full min-h-[34px] bg-transparent text-base sm:text-sm text-[#3F2732] placeholder:text-[#9A6F82] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa từ khóa tìm kiếm"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#8B526B] hover:bg-[#F5E0E9] hover:text-[#452836] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="hidden sm:inline-block shrink-0 border-l border-[#E6C9D5] pl-3 text-[11px] uppercase tracking-[0.18em] text-[#8B526B] tabular-nums">
            {visibleMuses.length}/{MUSES.length}
          </span>
        </div>
      </div>

      {/* Empty Search State */}
      {visibleMuses.length === 0 ? (
        <div className="relative z-10 mx-auto max-w-lg rounded-sm border border-[#D8B4C3] bg-[#FFF9FB] px-6 py-12 text-center shadow-[0_12px_28px_rgba(110,60,82,0.08)]">
          <p className="font-serif text-2xl text-[#452836]">
            Không tìm thấy nhân vật phù hợp
          </p>
          <p className="mt-2 text-sm text-[#6E4558]">
            Chưa có hồ sơ nào khớp với từ khóa “<span className="font-medium text-[#452836]">{searchQuery}</span>”.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#7A4A60] bg-[#7A4A60] px-5 py-2 text-xs uppercase tracking-[0.2em] text-[#FFFFFF] hover:bg-[#965C76] hover:border-[#965C76] transition-colors cursor-pointer"
          >
            <span>Hiện tất cả hồ sơ</span>
          </button>
        </div>
      ) : (
        /* Responsive Archive Grid (sleek 2-col on mobile, centered for 1-2 items, up to 4 on xl) */
        <div
          className={
            visibleMuses.length === 1
              ? 'relative z-10 mx-auto w-full max-w-[300px] sm:max-w-[330px]'
              : visibleMuses.length === 2
              ? 'relative z-10 mx-auto max-w-[640px] grid grid-cols-2 sm:auto-rows-fr gap-2.5 sm:gap-5 items-stretch'
              : 'relative z-10 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 sm:auto-rows-fr gap-2.5 sm:gap-5 items-stretch'
          }
        >
          {visibleMuses.map((muse, idx) => {
            const hasValidImage = Boolean(muse.image) && !failedImages[muse.id];
            const MAX_CARD_TAGS = 4;
            const visibleTags = muse.tags.slice(0, MAX_CARD_TAGS);
            const hiddenTagCount = muse.tags.length - visibleTags.length;

            return (
              <motion.article
                key={muse.id}
                role="button"
                tabIndex={0}
                aria-label={`Mở hồ sơ chi tiết của ${muse.name}`}
                onClick={() => openDossier(muse, 'backstory')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openDossier(muse, 'backstory');
                  }
                }}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.38, delay: Math.min(idx * 0.05, 0.2), ease: [0.16, 1, 0.3, 1] }}
                className="group relative flex h-full flex-col rounded-sm border border-[#CFA6B7] bg-[#FFF9FB] shadow-[0_8px_22px_rgba(110,60,82,0.08)] p-2.5 pb-3 sm:p-3.5 sm:pb-4 transition-colors duration-200 hover:border-[#9B5B77] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B5B77]"
              >
                {/* Small non-intrusive rosy linen swatch watermark */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm bg-[#FFF9FB] z-0" aria-hidden="true">
                  <PinkLinenSwatch
                    className={`absolute w-20 sm:w-24 h-20 sm:h-24 opacity-25 ${
                      idx % 2 === 0 ? '-top-4 -left-4 -rotate-6' : '-bottom-4 -right-4 rotate-6'
                    }`}
                  />
                </div>
                {/* Asymmetric bullet-journal attachment (alternates tape & paperclip, never mirrored) */}
                {idx % 3 === 0 ? (
                  <WashiTape
                    tone="kraft"
                    className="absolute -top-1.5 sm:-top-2 left-4 sm:left-6 z-30 w-9 sm:w-12 h-2 sm:h-2.5 -rotate-[5deg]"
                  />
                ) : idx % 3 === 1 ? (
                  <BrassPaperclip className="hidden sm:block absolute -top-3.5 right-6 z-30 w-4 h-8 text-[#B48A92] rotate-[8deg]" />
                ) : (
                  <WashiTape
                    tone="blush"
                    className="absolute -bottom-1.5 right-4 sm:right-6 z-30 w-9 sm:w-11 h-2 sm:h-2.5 rotate-[4deg]"
                  />
                )}
                <PinkFloralLaceEdge
                  className={`hidden sm:block pointer-events-none absolute top-3 bottom-3 w-2 opacity-25 z-10 ${
                    idx % 2 === 0 ? 'left-0.5' : 'right-0.5'
                  }`}
                />
                {idx % 2 === 0 && (
                  <PressedFlowerSprig
                    variant="rose"
                    className="hidden sm:block absolute -bottom-2.5 -right-2 w-7 h-10 z-20 rotate-[14deg] opacity-78"
                  />
                )}

                {/* Top Index & Live View Count + Mini Satin Bow */}
                <div className="relative z-10 mb-1.5 sm:mb-2 flex items-center justify-between px-0.5 sm:px-1 text-[9px] sm:text-[9.5px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-[#7A4D61]">
                  <span className="text-[#452836] font-semibold tabular-nums">{muse.index}</span>
                  <SatinBowBadge size="xs" className="hidden sm:block w-7 opacity-95" />
                  <motion.span
                    key={viewCounts[muse.id] ?? 0}
                    initial={{ scale: 1.18, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    title="Số lượt xem hồ sơ"
                    className="inline-flex items-center gap-0.5 sm:gap-1 font-medium tabular-nums text-[#7A4D61]"
                  >
                    <Eye className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#A2637F]" aria-hidden="true" />
                    <span>{formatViewCount(viewCounts[muse.id] ?? 0)}</span>
                  </motion.span>
                </div>

                {/* Compact Framed Coquette Portrait */}
                <div className="relative z-10 mx-auto w-full max-w-[152px] sm:max-w-[196px] transition-transform duration-300 ease-out sm:-rotate-[0.5deg] group-hover:rotate-0">
                  <CoquettePortraitFrame
                    aspectClass="aspect-[4/5]"
                    caption={muse.collectionLabel}
                    tone="paper"
                    compact
                  >
                    {hasValidImage ? (
                      <img
                        src={muse.image}
                        alt={`Chân dung ${muse.name}`}
                        referrerPolicy="no-referrer"
                        decoding="async"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [muse.id]: true }))
                        }
                        className={`h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
                          muse.imageFit === 'contain'
                            ? `object-contain ${muse.imageBackdropClass ?? 'bg-[#F5E8EE]'}`
                            : 'object-cover object-top'
                        }`}
                      />
                    ) : (
                      <div className="h-full w-full transition-transform duration-300 ease-out group-hover:scale-[1.02]">
                        <VeiledCameoPlate label={muse.name} />
                      </div>
                    )}
                  </CoquettePortraitFrame>
                </div>

                {/* Character Metadata: Name, Slogan & Truncated Tags */}
                <div className="relative z-10 flex flex-1 flex-col gap-1 sm:gap-1.5 pt-2 sm:pt-2.5 px-0.5 text-center min-w-0">
                  <div className="relative mx-auto max-w-full inline-flex flex-col items-center px-0.5 sm:px-1 pt-0.5 transition-transform duration-200 group-hover:scale-[1.02]">
                    <h2 className="font-[family-name:var(--font-editorial)] text-balance text-[0.94rem] sm:text-[1.28rem] font-bold tracking-[0.01em] leading-[1.22] bg-gradient-to-r from-[#5A243E] via-[#944268] to-[#5A243E] bg-clip-text text-transparent">
                      {muse.name}
                    </h2>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 sm:mt-1 h-[2.5px] sm:h-[3px] w-[60%] rounded-full bg-gradient-to-r from-transparent via-[#EAB7CE] to-transparent transition-all duration-200 group-hover:w-[82%]"
                    />
                  </div>

                  <p className="font-serif italic text-[11px] sm:text-[12.5px] leading-snug text-[#6E3E54] px-0.5 sm:px-1 line-clamp-2">
                    “{muse.slogan}”
                  </p>

                  {/* Compact Tags Preview (clickable to search; fewer shown on narrow phones) */}
                  <div className="flex flex-wrap items-center justify-center gap-1 pt-0.5 sm:pt-1 mt-auto">
                    {visibleTags.map((tag, tagIdx) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSearchQuery(tag);
                        }}
                        title={`Tìm theo tag "${tag}"`}
                        className={`${
                          tagIdx >= 2 ? 'hidden sm:inline-block' : 'inline-block'
                        } border border-[#DFC0CD] bg-[#FFFFFF] px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-medium text-[#543142] rounded-xs hover:bg-[#F7DFE9] hover:border-[#9B5B77] transition-colors cursor-pointer`}
                      >
                        {tag}
                      </button>
                    ))}
                    {muse.tags.length > 2 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openDossier(muse, 'backstory');
                        }}
                        title="Xem toàn bộ tag trong hồ sơ"
                        className="inline-block sm:hidden border border-dashed border-[#D3AAB9] bg-[#FCF0F5] px-1.5 py-0.5 text-[9px] font-semibold text-[#8B526B] rounded-xs cursor-pointer tabular-nums"
                      >
                        +{muse.tags.length - 2}
                      </button>
                    )}
                    {hiddenTagCount > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openDossier(muse, 'backstory');
                        }}
                        title="Xem toàn bộ tag trong hồ sơ"
                        className="hidden sm:inline-block border border-dashed border-[#D3AAB9] bg-[#FCF0F5] px-1.5 py-0.5 text-[10px] font-semibold text-[#8B526B] rounded-xs hover:bg-[#F4D9E5] transition-colors cursor-pointer tabular-nums"
                      >
                        +{hiddenTagCount}
                      </button>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Sheer Organza Ribbon Divider + Chapter Navigation */}
      <div className="mt-16 sm:mt-20 space-y-10">
        <OrganzaRibbonDivider />

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 border-t border-[#D8B4C3] pt-8">
          <button
            type="button"
            onClick={() => onNavigate('residence')}
            className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center sm:justify-start gap-2 text-xs uppercase tracking-[0.22em] font-medium text-[#7A4D61] hover:text-[#452836] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại The Residence</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('confessions')}
            className="ribbon-tag-btn inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-2 bg-[#7A4A60] px-7 py-2.5 text-xs uppercase tracking-[0.22em] text-[#FFFFFF] hover:bg-[#965C76] transition-colors cursor-pointer"
          >
            <span>Sang Secret Letters</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* CHARACTER DOSSIER MODAL (portaled to document.body so Navbar never overlaps it) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedMuse && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={closeDossier}
                className="fixed inset-0 z-50 flex items-center justify-center bg-[#542E3E]/62 md:backdrop-blur-xs p-2.5 sm:p-6 overflow-y-auto"
              >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="muse-dossier-title"
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.985 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-5xl rounded-sm border border-[#CFA6B7] bg-[#FFF9FB] shadow-[0_24px_65px_rgba(88,44,64,0.34)] overflow-hidden flex flex-col max-h-[92dvh] md:max-h-[90vh]"
            >
              {/* Always-pinned Close Button */}
              <button
                type="button"
                onClick={closeDossier}
                aria-label="Đóng hồ sơ nhân vật"
                className="absolute top-3 right-3 sm:top-3.5 sm:right-3.5 z-40 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#CFA6B7] bg-[#FFFFFF]/98 text-[#543142] hover:border-[#8B4D68] hover:text-[#8B4D68] transition-colors cursor-pointer shadow-sm"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Main Scroll Wrapper: single scroll on mobile, dual columns on md+ */}
              <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden overscroll-contain">
                {/* Left Velvet Rose Diary Column */}
                <div className="w-full md:w-[272px] lg:w-[336px] shrink-0 relative bg-gradient-to-b from-[#78495E] to-[#61384A] p-4 sm:p-5 lg:p-6 flex flex-col justify-between items-center md:text-center md:overflow-y-auto">
                  {/* Antique hairline inner border & sparkles */}
                  <div
                    className="pointer-events-none absolute inset-2 md:inset-2.5 border border-[#FCEAF1]/28"
                    aria-hidden="true"
                  />
                  <BlingSparkle className="pointer-events-none hidden md:block absolute top-4 left-4 w-3.5 h-3.5 text-[#FCEAF1]/75" />
                  <BlingSparkle className="pointer-events-none hidden md:block absolute bottom-16 right-4 w-3.5 h-3.5 text-[#FCEAF1]/68" />

                  <div className="relative z-10 w-full flex flex-row md:flex-col items-center gap-3.5 md:gap-0 pr-11 md:pr-0">
                    <div className="hidden md:inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-[#FCEAF1] mb-2">
                      <LocketHeart className="w-3 h-3 text-[#FCEAF1]" />
                      <span>{selectedMuse.tarotArcana ?? selectedMuse.collectionLabel}</span>
                    </div>

                    {/* Satin Bow perched lightly above portrait on desktop */}
                    <SatinBowBadge size="xs" className="hidden md:block relative z-20 w-9 -mb-2 opacity-95" />

                    <div className="relative w-[88px] shrink-0 md:w-full md:max-w-[202px] lg:max-w-[244px]">
                      {/* Relaxed single brass paperclip (no mirrored twin tapes) */}
                      <BrassPaperclip className="hidden md:block absolute -top-4 right-4 z-30 w-5 h-10 text-[#F3D5E1] rotate-[10deg]" />
                      <CoquettePortraitFrame
                        aspectClass="aspect-[4/5]"
                        caption={selectedMuse.index}
                        tone="velvet"
                        compact={false}
                        className="hidden md:block"
                      >
                        {selectedMuse.image && !failedImages[selectedMuse.id] ? (
                          <img
                            src={selectedMuse.image}
                            alt={`Chân dung lưu trữ ${selectedMuse.name}`}
                            referrerPolicy="no-referrer"
                            decoding="async"
                            className={`h-full w-full ${
                              selectedMuse.imageFit === 'contain'
                                ? `object-contain ${selectedMuse.imageBackdropClass ?? 'bg-[#F5E8EE]'}`
                                : 'object-cover object-top'
                            }`}
                          />
                        ) : (
                          <VeiledCameoPlate label={selectedMuse.name} />
                        )}
                      </CoquettePortraitFrame>
                      {/* Compact mat frame for narrow mobile modal header */}
                      <CoquettePortraitFrame
                        aspectClass="aspect-[3/4]"
                        tone="velvet"
                        compact
                        className="block md:hidden"
                      >
                        {selectedMuse.image && !failedImages[selectedMuse.id] ? (
                          <img
                            src={selectedMuse.image}
                            alt={`Chân dung lưu trữ ${selectedMuse.name}`}
                            referrerPolicy="no-referrer"
                            decoding="async"
                            className={`h-full w-full ${
                              selectedMuse.imageFit === 'contain'
                                ? `object-contain ${selectedMuse.imageBackdropClass ?? 'bg-[#F5E8EE]'}`
                                : 'object-cover object-top'
                            }`}
                          />
                        ) : (
                          <VeiledCameoPlate label={selectedMuse.name} />
                        )}
                      </CoquettePortraitFrame>
                    </div>

                    <div className="flex-1 min-w-0 text-left md:text-center md:flex md:flex-col md:items-center">
                      <p className="inline-flex md:hidden items-center gap-1.5 text-[9.5px] uppercase tracking-[0.18em] text-[#FCEAF1] mb-1">
                        <LocketHeart className="w-2.5 h-2.5 text-[#FCEAF1]" />
                        <span>{selectedMuse.tarotArcana ?? selectedMuse.collectionLabel}</span>
                      </p>
                      <p className="md:mt-3.5 text-[10px] md:text-[10.5px] uppercase tracking-[0.18em] md:tracking-[0.22em] text-[#F5D6E3] tabular-nums">
                        {selectedMuse.index} · {selectedMuse.collectionLabel}
                      </p>

                      <PearlStrand className="hidden md:flex w-32 lg:w-36 my-2.5 opacity-75" />

                      <p className="mt-1.5 md:mt-0 font-serif italic text-[13px] md:text-[13.5px] lg:text-[14.5px] leading-snug md:leading-relaxed text-[#FFFFFF] max-w-xs line-clamp-3 md:line-clamp-none">
                        “{selectedMuse.slogan}”
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 mt-5 hidden md:flex justify-center">
                    <WaxSeal monogram="R" size="sm" />
                  </div>
                </div>

                {/* Right Stationery Reading Pane Column */}
                <div className="relative flex-1 min-w-0 md:min-h-0 flex flex-col bg-[#FFF9FB] md:overflow-hidden">
                  <RuffleLaceTrim color="#F7E3EC" strokeColor="#D8B4C3" className="relative z-10 shrink-0" />

                  {/* Subtle edge lace & blended paper watermarks kept soft behind crisp text */}
                  <PinkFloralLaceEdge className="hidden sm:block pointer-events-none absolute top-4 bottom-4 right-0.5 w-3 opacity-26 z-0" />
                  <CalligraphyOverlay className="pointer-events-none absolute top-14 -right-6 w-48 h-44 opacity-[0.26] rotate-6 z-0" />
                  <BotanicalCollageOverlay className="pointer-events-none absolute bottom-12 -left-6 w-48 h-40 opacity-[0.24] z-0" />

                  {/* Sticky Header + Tabs inside Reading Pane on desktop, natural flow on mobile */}
                  <div className="relative z-10 shrink-0 border-b border-[#E6C9D5] px-4 sm:px-6 lg:px-8 pt-4 sm:pt-5 pb-3 bg-[#FFF9FB]/95">
                    <div className="md:pr-10">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-1">
                        <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-[10.5px] uppercase tracking-[0.22em] sm:tracking-[0.26em] font-semibold text-[#8B526B]">
                          <BlingSparkle className="w-2.5 h-2.5 text-[#B4708E]" />
                          <span>Hồ Sơ Lưu Trữ · Dossier</span>
                        </p>
                        <span
                          title="Số lượt xem hồ sơ"
                          className="inline-flex items-center gap-1 rounded-full bg-[#F8E4EC] px-2.5 py-0.5 text-[10.5px] font-medium tabular-nums text-[#7A4A60]"
                        >
                          <Eye className="w-3 h-3 text-[#9B5B77]" aria-hidden="true" />
                          <span>{formatViewCount(viewCounts[selectedMuse.id] ?? 0)} lượt xem</span>
                        </span>
                      </div>
                      <div className="relative inline-block max-w-full">
                        <h3
                          id="muse-dossier-title"
                          className="relative z-10 font-[family-name:var(--font-editorial)] text-balance text-[1.5rem] sm:text-[1.95rem] lg:text-[2.2rem] font-bold tracking-[0.01em] leading-[1.18] bg-gradient-to-r from-[#56223B] via-[#8E3F64] to-[#5A243E] bg-clip-text text-transparent"
                        >
                          {selectedMuse.name}
                        </h3>
                        <span
                          aria-hidden="true"
                          className="block -mt-1.5 sm:-mt-2 h-[7px] sm:h-[9px] w-full rounded-full bg-gradient-to-r from-[#F4CEDF]/90 via-[#F9E1EC]/85 to-transparent"
                        />
                      </div>
                      {selectedMuse.credit && (
                        <div className="mt-2">
                          {selectedMuse.credit.url ? (
                            <a
                              href={selectedMuse.credit.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC0CD] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-medium text-[#6B3F53] hover:border-[#8B4D68] hover:bg-[#FCEFF4] hover:text-[#452836] transition-colors"
                            >
                              <span className="text-[#9A6F82]">{selectedMuse.credit.label}:</span>
                              <span className="font-semibold">{selectedMuse.credit.handle}</span>
                              <ExternalLink className="w-2.5 h-2.5 text-[#9A6F82]" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC0CD] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-medium text-[#6B3F53]">
                              <span className="text-[#9A6F82]">{selectedMuse.credit.label}:</span>
                              <span className="font-semibold">{selectedMuse.credit.handle}</span>
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Tags row */}
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-[#7A4D61] font-semibold mr-1">
                        ₊˚ ❥⋆｡ 𝐓𝐚𝐠:
                      </span>
                      {selectedMuse.tags.map((tag) => (
                        <span
                          key={tag}
                          className="border border-[#D8B4C3] bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-medium text-[#543142] rounded-xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Backstory / First Mess (or Openscene) Tabs with sliding underline */}
                    <div
                      role="tablist"
                      aria-label="Nội dung hồ sơ nhân vật"
                      className="mt-4 flex items-center gap-2"
                    >
                      {selectedMuse.backstory.length > 0 && (
                        <button
                          type="button"
                          role="tab"
                          aria-selected={modalTab === 'backstory'}
                          onClick={() => setModalTab('backstory')}
                          className={`relative inline-flex min-h-[42px] sm:min-h-0 flex-1 sm:flex-none items-center justify-center gap-1.5 px-3 sm:px-4 py-2 text-[11.5px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.18em] transition-colors cursor-pointer ${
                            modalTab === 'backstory'
                              ? 'text-[#452836] font-semibold bg-[#F8E4EC]/80'
                              : 'text-[#7A4D61] hover:text-[#452836]'
                          }`}
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Backstory</span>
                          {modalTab === 'backstory' && (
                            <motion.span
                              layoutId="museDossierTabIndicator"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-x-0 bottom-0 h-[2px] bg-[#8B4D68]"
                            />
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        role="tab"
                        aria-selected={modalTab === 'firstMessage'}
                        onClick={() => setModalTab('firstMessage')}
                        className={`relative inline-flex min-h-[42px] sm:min-h-0 flex-1 sm:flex-none items-center justify-center gap-1.5 px-3 sm:px-4 py-2 text-[11.5px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.18em] transition-colors cursor-pointer ${
                          modalTab === 'firstMessage'
                            ? 'text-[#452836] font-semibold bg-[#F8E4EC]/80'
                            : 'text-[#7A4D61] hover:text-[#452836]'
                        }`}
                      >
                        <MessageSquareQuote className="w-3.5 h-3.5" />
                        <span>{selectedMuse.firstMessageLabel ?? 'First Mess'}</span>
                        {modalTab === 'firstMessage' && (
                          <motion.span
                            layoutId="museDossierTabIndicator"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-x-0 bottom-0 h-[2px] bg-[#8B4D68]"
                          />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Story Area (flows naturally inside single mobile scroll; independently scrolls on md+) */}
                  <div className="relative z-10 md:flex-1 md:min-h-0 md:overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 overscroll-contain">
                    <AnimatePresence mode="wait">
                      {modalTab === 'backstory' ? (
                        <motion.div
                          key="tab-backstory"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="space-y-4 max-w-2xl"
                        >
                          <div className="flex flex-col items-center gap-2 pb-1">
                            <p className="text-center font-serif text-base sm:text-lg font-medium tracking-wide text-[#7A455C]">
                              ⋆.𐙚 ̊. 𝐁𝐀𝐂𝐊𝐒𝐓𝐎𝐑𝐘 ₊˚⊹ᰔ
                            </p>
                            <PearlStrand className="w-40" />
                          </div>
                          {selectedMuse.backstory.map((paragraph, index) => {
                            const trimmed = paragraph.trim();
                            if (/^[╭╰]─+.*─+[╯╮]?$/.test(trimmed)) {
                              return (
                                <hr
                                  key={index}
                                  className="my-2 border-t border-dashed border-[#D8B4C3]"
                                />
                              );
                            }
                            if (trimmed.startsWith('╭✦') || trimmed.startsWith('┏━')) {
                              return (
                                <div
                                  key={index}
                                  className="mt-3 rounded-xs border border-[#E6C9D5] bg-[#FCF0F5] px-3.5 py-2 text-center text-[12.5px] sm:text-[13px] font-semibold tracking-wide text-[#5A243E]"
                                >
                                  {trimmed.replace(/^[╭┏✦━\s]+|[╮┓✦━\s]+$/g, '')}
                                </div>
                              );
                            }
                            if (trimmed.startsWith('┗━')) {
                              return (
                                <p
                                  key={index}
                                  className="mb-3 text-center text-[12px] italic text-[#8B526B]"
                                >
                                  {trimmed.replace(/^[┗━\s]+|[┛━\s]+$/g, '')}
                                </p>
                              );
                            }
                            if (trimmed.startsWith('♡') || trimmed.startsWith('┃')) {
                              return (
                                <p
                                  key={index}
                                  className="rounded-xs bg-[#FFFFFF]/85 border-l-2 border-[#D8A3B9] px-3 py-1 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#4A2B39]"
                                >
                                  {renderInlineText(trimmed.replace(/^┃\s*/, ''))}
                                </p>
                              );
                            }
                            if (trimmed.startsWith('╰┈➤')) {
                              return (
                                <p
                                  key={index}
                                  className="rounded-xs border border-[#E6C9D5] bg-[#FDF5F8] px-3.5 py-2.5 text-[13.5px] sm:text-[14px] leading-[1.7] text-[#4E2C3B]"
                                >
                                  {renderInlineText(trimmed)}
                                </p>
                              );
                            }
                            return (
                              <p
                                key={index}
                                className="text-[14.5px] sm:text-[15px] leading-[1.82] sm:leading-[1.86] text-[#3F2732]"
                              >
                                {renderInlineText(paragraph)}
                              </p>
                            );
                          })}
                          <div className="pt-3 text-center space-y-4">
                            <div className="inline-flex items-center gap-2 text-sm text-[#8B526B]">
                              <PressedFlowerSprig variant="rose" withTape={false} className="w-6 h-9 opacity-80" />
                              <span>. ˚◞♡   ⃗ *ೃ༄</span>
                            </div>
                            <div>
                              <button
                                type="button"
                                onClick={() => setModalTab('firstMessage')}
                                className="inline-flex items-center gap-2 border border-[#CFA6B7] bg-[#F8E4EC] px-5 py-2 text-xs uppercase tracking-[0.2em] font-medium text-[#452836] hover:bg-[#F1D2DF] transition-colors cursor-pointer"
                              >
                                <span>Đọc tiếp First Mess</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="tab-first-mess"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="space-y-4 max-w-2xl"
                        >
                          <div className="flex flex-col items-center gap-2 pb-1">
                            <p className="text-center font-serif text-base sm:text-lg font-medium tracking-wide text-[#7A455C]">
                              {selectedMuse.id === 'opw-lac-tuyet-vi-thang'
                                ? '˚₊· ❄️ ‧₊˚ 𝐎𝐏𝐄𝐍𝐒𝐂𝐄𝐍𝐄 ˚₊· ❄️ ‧₊˚'
                                : selectedMuse.firstMessageLabel === 'Openscene'
                                ? '⋆.𐙚 ̊. 𝐎𝐏𝐄𝐍𝐒𝐂𝐄𝐍𝐄 ₊˚⊹ᰔ'
                                : '⋆.𐙚 ̊. 𝐅𝐈𝐑𝐒𝐓 𝐌𝐄𝐒𝐒 ₊˚⊹ᰔ'}
                            </p>
                            <PearlStrand className="w-40" />
                          </div>
                          {selectedMuse.firstMessage.length === 0 && (
                            <p className="py-6 text-center font-serif italic text-[15px] text-[#7A4D61]">
                              Nội dung đang được cập nhật...
                            </p>
                          )}
                          {selectedMuse.firstMessage.map((paragraph, index) => {
                            const trimmed = paragraph.trim();
                            if (/^[╭╰╮╯─]+$/.test(trimmed)) {
                              return (
                                <hr
                                  key={index}
                                  className="my-2 border-t border-dashed border-[#D8B4C3]"
                                />
                              );
                            }
                            if (trimmed.startsWith('🔴 LIVE')) {
                              return (
                                <div
                                  key={index}
                                  className="rounded-xs border border-[#E6C9D5] bg-[#FCF0F5] px-3.5 py-2 text-[13px] sm:text-[13.5px] font-semibold text-[#5A243E]"
                                >
                                  {trimmed}
                                </div>
                              );
                            }
                            if (trimmed.startsWith('↳')) {
                              return (
                                <p
                                  key={index}
                                  className="pl-4 border-l-2 border-[#E6C9D5] text-[13px] sm:text-[13.5px] leading-[1.68] text-[#543142]"
                                >
                                  {renderInlineText(trimmed)}
                                </p>
                              );
                            }
                            if (/^\[[^\]]+\]\s*·/.test(trimmed)) {
                              return (
                                <p
                                  key={index}
                                  className="rounded-xs bg-[#FFFFFF]/80 border border-[#F0DCE5] px-3 py-1.5 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#3F2732]"
                                >
                                  {renderInlineText(trimmed)}
                                </p>
                              );
                            }
                            if (trimmed.startsWith('┏━') || trimmed.startsWith('╭✦')) {
                              return (
                                <div
                                  key={index}
                                  className="mt-3 rounded-xs border border-[#E6C9D5] bg-[#FCF0F5] px-3.5 py-2 text-center text-[12.5px] sm:text-[13px] font-semibold tracking-wide text-[#5A243E]"
                                >
                                  {trimmed.replace(/^[╭┏✦━\s]+|[╮┓✦━\s]+$/g, '')}
                                </div>
                              );
                            }
                            if (trimmed.startsWith('┗━')) {
                              return (
                                <p
                                  key={index}
                                  className="mb-3 text-center text-[12px] italic text-[#8B526B]"
                                >
                                  {trimmed.replace(/^[┗━\s]+|[┛━\s]+$/g, '')}
                                </p>
                              );
                            }
                            if (trimmed.startsWith('┃') || trimmed.startsWith('♡')) {
                              return (
                                <p
                                  key={index}
                                  className="rounded-xs bg-[#FFFFFF]/85 border-l-2 border-[#D8A3B9] px-3 py-1 text-[13.5px] sm:text-[14px] leading-[1.65] text-[#4A2B39]"
                                >
                                  {renderInlineText(trimmed.replace(/^┃\s*/, ''))}
                                </p>
                              );
                            }
                            if (trimmed.startsWith('╰┈➤')) {
                              return (
                                <p
                                  key={index}
                                  className="rounded-xs border border-[#E6C9D5] bg-[#FDF5F8] px-3.5 py-2.5 text-[13.5px] sm:text-[14px] leading-[1.7] text-[#4E2C3B]"
                                >
                                  {renderInlineText(trimmed)}
                                </p>
                              );
                            }
                            if (trimmed.includes('𝐎𝐏𝐄𝐍𝐒𝐂𝐄𝐍𝐄')) {
                              return null;
                            }
                            return (
                              <p
                                key={index}
                                className="text-[14.5px] sm:text-[15px] leading-[1.82] sm:leading-[1.86] text-[#3F2732]"
                              >
                                {renderInlineText(paragraph)}
                              </p>
                            );
                          })}
                          <div className="pt-3 text-center">
                            <div className="inline-flex items-center gap-2 text-sm text-[#8B526B]">
                              <PressedFlowerSprig variant="lavender" withTape={false} className="w-6 h-9 opacity-80" />
                              <span>. ˚◞♡   ⃗ *ೃ༄</span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Pinned Bottom Modal Action Footer (always reachable on mobile & desktop) */}
              <div className="relative z-20 shrink-0 border-t border-[#E6C9D5] bg-[#FFF9FB] px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3">
                  {selectedMuse.promptVersions?.length || selectedMuse.promptUrl ? (
                    !selectedMuse.passAnswer || isCurrentUnlocked ? (
                      selectedMuse.promptVersions?.length ? (
                        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2">
                          {selectedMuse.promptVersions.map((ver, vIdx) => (
                            <a
                              key={ver.label}
                              href={ver.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={ver.note}
                              className={`inline-flex min-h-[42px] sm:min-h-0 items-center justify-center gap-1.5 border px-4 py-2 text-[11px] uppercase tracking-[0.16em] font-medium transition-colors whitespace-nowrap ${
                                vIdx === 0
                                  ? 'border-[#7A4A60] bg-[#7A4A60] text-[#FFFFFF] hover:bg-[#965C76] hover:border-[#965C76]'
                                  : 'border-[#B4708E] bg-[#FCEFF4] text-[#5A2D42] hover:bg-[#F5D8E4] hover:border-[#8B4D68]'
                              }`}
                            >
                              {selectedMuse.passAnswer && vIdx === 0 && <Unlock className="w-3.5 h-3.5" />}
                              <span>{ver.label}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ))}
                        </div>
                      ) : (
                        <a
                          href={selectedMuse.promptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-2 border border-[#7A4A60] bg-[#7A4A60] px-5 py-2.5 sm:py-2 text-xs uppercase tracking-[0.2em] text-[#FFFFFF] font-medium hover:bg-[#965C76] hover:border-[#965C76] transition-colors"
                        >
                          {selectedMuse.passAnswer && <Unlock className="w-3.5 h-3.5" />}
                          <span>Mở Character</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setPassError(null);
                          setIsPassPromptOpen(true);
                        }}
                        className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-2 border border-[#7A4A60] bg-[#7A4A60] px-5 py-2.5 sm:py-2 text-xs uppercase tracking-[0.2em] text-[#FFFFFF] font-medium hover:bg-[#965C76] hover:border-[#965C76] transition-colors cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Mở Character</span>
                      </button>
                    )
                  ) : (
                    <span className="hidden sm:block" />
                  )}

                  <button
                    type="button"
                    onClick={closeDossier}
                    className="min-h-[44px] sm:min-h-0 rounded-full border border-[#CFA6B7] px-5 py-2 text-xs uppercase tracking-[0.2em] font-medium text-[#543142] hover:border-[#8B4D68] hover:text-[#452836] transition-colors cursor-pointer"
                  >
                    Đóng Hồ Sơ
                  </button>
                </div>
              </div>

              {/* Minimal Pass Gate Overlay — closes instantly on unlock */}
              <AnimatePresence>
                {(selectedMuse.promptVersions?.length || selectedMuse.promptUrl) && selectedMuse.passAnswer && isPassPromptOpen && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.16 }}
                    onClick={() => {
                      setIsPassPromptOpen(false);
                      setPassError(null);
                    }}
                    className="absolute inset-0 z-50 flex items-center justify-center bg-[#3F2030]/60 md:backdrop-blur-[2px] p-4 overflow-y-auto"
                  >
                    <motion.form
                      key={`pass-form-${passShakeKey}`}
                      onSubmit={handlePassSubmit}
                      onClick={(e) => e.stopPropagation()}
                      initial={passShakeKey > 0 ? { x: -7 } : { opacity: 0, scale: 0.96, y: 6 }}
                      animate={passShakeKey > 0 ? { x: [0, 7, -6, 4, -2, 0] } : { opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: 4 }}
                      transition={{ duration: passShakeKey > 0 ? 0.28 : 0.18 }}
                      className="relative w-full max-w-sm rounded-sm border border-[#CFA6B7] bg-[#FFF9FB] p-4 sm:p-5 shadow-[0_20px_50px_rgba(45,18,32,0.34)] space-y-3"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setIsPassPromptOpen(false);
                          setPassError(null);
                        }}
                        aria-label="Đóng khung nhập pass"
                        className="absolute top-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#8B526B] hover:bg-[#F5E0E9] hover:text-[#452836] transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      <div className="pr-7">
                        <p className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] font-semibold text-[#8B526B]">
                          <KeyRound className="w-3 h-3" />
                          <span>Nhập mật khẩu</span>
                        </p>
                        <label
                          htmlFor="character-pass-input"
                          className="mt-1 block font-serif text-lg sm:text-xl text-[#452836] leading-snug"
                        >
                          {selectedMuse.passQuestion ?? 'Nhập pass để mở khóa:'}
                        </label>
                        {selectedMuse.passHint && (
                          <p className="mt-1 text-[11.5px] italic text-[#8B526B]">
                            {selectedMuse.passHint}
                          </p>
                        )}
                      </div>

                      <div className="flex items-stretch gap-2">
                        <input
                          ref={passInputRef}
                          id="character-pass-input"
                          type="text"
                          autoComplete="off"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          enterKeyHint="go"
                          value={passInput}
                          onChange={(e) => {
                            setPassInput(e.target.value);
                            if (passError) setPassError(null);
                          }}
                          placeholder="Đáp án..."
                          className="min-w-0 flex-1 min-h-[44px] rounded-xs border border-[#CFA6B7] bg-[#FFFFFF] px-3 py-2 text-base sm:text-sm text-[#3F2732] placeholder:text-[#9A6F82] focus:border-[#8B4D68] focus:outline-none transition-colors"
                        />
                        <button
                          type="submit"
                          className="shrink-0 min-h-[44px] rounded-xs bg-[#7A4A60] px-4 text-xs uppercase tracking-[0.16em] text-[#FFFFFF] font-medium hover:bg-[#965C76] active:scale-[0.98] transition-all cursor-pointer"
                        >
                          Mở
                        </button>
                      </div>

                      {passError && (
                        <p role="alert" className="text-xs font-medium text-[#A33A63]">
                          {passError}
                        </p>
                      )}
                    </motion.form>
                  </motion.div>
                )}
              </AnimatePresence>

              <RuffleLaceTrim direction="top" color="#F2E2E8" strokeColor="#D8B4C3" className="shrink-0" />
            </motion.div>
          </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
