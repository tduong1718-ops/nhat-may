import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Feather,
  HeartHandshake,
  Lightbulb,
  MessageSquareHeart,
  Plus,
  X,
} from 'lucide-react';
import type { SalonPage } from '../App';
import {
  CATEGORY_VIETNAMESE_SUB,
  CONFESSION_CATEGORIES,
  ConfessionCategory,
  ConfessionLetter,
} from '../data/salonData';
import {
  createLetterInFirestore,
  LETTER_CONSTRAINTS,
  subscribeLetters,
} from '../lib/salonStore';
import {
  BotanicalCollageOverlay,
  BrassPaperclip,
  CalligraphyOverlay,
  LocketHeart,
  OrganzaRibbonDivider,
  PinkFloralLaceEdge,
  PinkLinenSwatch,
  PressedFlowerSprig,
  RuffleLaceTrim,
  SatinBowBadge,
  WashiTape,
  WaxSeal,
} from './Ornaments';

const DRAFT_KEY = 'reve_interdit_secret_letter_draft_v1';

interface ConfessionsSalonProps {
  isComposeOpen: boolean;
  onOpenCompose: () => void;
  onCloseCompose: () => void;
  onNavigate: (page: SalonPage) => void;
}

const TOPIC_OPTIONS: {
  id: ConfessionCategory;
  label: string;
  hint: string;
  placeholderTitle: string;
  placeholderBody: string;
}[] = [
  {
    id: 'Tâm Sự',
    label: 'Tâm Sự',
    hint: 'Chia sẻ cảm xúc & lời nhắn',
    placeholderTitle: 'Ví dụ: Đôi dòng tâm sự gửi Nhật và Mây...',
    placeholderBody: 'Viết những điều bạn muốn sẻ chia hoặc nhắn gửi lại đây...',
  },
  {
    id: 'Feedback',
    label: 'Feedback',
    hint: 'Góp ý về web & trải nghiệm',
    placeholderTitle: 'Ví dụ: Góp ý nhỏ về giao diện hoặc nhân vật...',
    placeholderBody: 'Chia sẻ cảm nhận hoặc điều bạn muốn tụi mình cải thiện thêm...',
  },
  {
    id: 'Idea',
    label: 'Idea',
    hint: 'Đề xuất plot & nhân vật mới',
    placeholderTitle: 'Ví dụ: Ý tưởng thiết lập nhân vật tiếp theo...',
    placeholderBody: 'Mô tả motif, tag, bối cảnh hoặc kiểu nhân vật bạn muốn thấy sắp tới...',
  },
];

function toRoman(num: number): string {
  const pairs: [number, string][] = [
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = Math.max(1, num);
  let out = '';
  for (const [val, sym] of pairs) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

function TopicIcon({ topic, className = 'w-3.5 h-3.5' }: { topic: ConfessionCategory; className?: string }) {
  if (topic === 'Feedback') return <MessageSquareHeart className={className} />;
  if (topic === 'Idea') return <Lightbulb className={className} />;
  return <HeartHandshake className={className} />;
}

export function ConfessionsSalon({
  isComposeOpen,
  onOpenCompose,
  onCloseCompose,
  onNavigate,
}: ConfessionsSalonProps) {
  const [letters, setLetters] = useState<ConfessionLetter[]>([]);
  const [isLoadingLetters, setIsLoadingLetters] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [activeCategory, setActiveCategory] = useState<'All' | ConfessionCategory>('All');
  const [readingLetterId, setReadingLetterId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const initialDraft = useMemo(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        return JSON.parse(raw) as {
          title?: string;
          category?: ConfessionCategory;
          isAnonymous?: boolean;
          authorName?: string;
          bodyText?: string;
          showPostscript?: boolean;
          postscript?: string;
        };
      }
    } catch {
      // Ignore storage errors
    }
    return {};
  }, []);

  const [title, setTitle] = useState(initialDraft.title ?? '');
  const [category, setCategory] = useState<ConfessionCategory>(initialDraft.category ?? 'Tâm Sự');
  const [isAnonymous, setIsAnonymous] = useState(initialDraft.isAnonymous ?? true);
  const [authorName, setAuthorName] = useState(initialDraft.authorName ?? '');
  const [bodyText, setBodyText] = useState(initialDraft.bodyText ?? '');
  const [showPostscript, setShowPostscript] = useState(initialDraft.showPostscript ?? false);
  const [postscript, setPostscript] = useState(initialDraft.postscript ?? '');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeLetters(
      (nextLetters) => {
        setLetters(nextLetters);
        setIsLoadingLetters(false);
      },
      () => {
        setIsLoadingLetters(false);
        setStatusNotice('Không thể tải hộp thư từ Firebase lúc này.');
      }
    );
    return unsubscribe;
  }, []);

  // Auto-save letter draft smoothly so nothing is lost when closing the modal
  useEffect(() => {
    try {
      const hasContent = Boolean(title.trim() || bodyText.trim() || authorName.trim() || postscript.trim());
      if (hasContent) {
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ title, category, isAnonymous, authorName, bodyText, showPostscript, postscript })
        );
      } else {
        localStorage.removeItem(DRAFT_KEY);
      }
    } catch {
      // Ignore storage write errors
    }
  }, [title, category, isAnonymous, authorName, bodyText, showPostscript, postscript]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: letters.length };
    for (const l of letters) {
      counts[l.category] = (counts[l.category] ?? 0) + 1;
    }
    return counts;
  }, [letters]);

  const filteredLetters = useMemo(() => {
    if (activeCategory === 'All') return letters;
    return letters.filter((letter) => letter.category === activeCategory);
  }, [letters, activeCategory]);

  const readingIndex = useMemo(
    () => filteredLetters.findIndex((item) => item.id === readingLetterId),
    [filteredLetters, readingLetterId]
  );

  const activeLetter = readingIndex >= 0 ? filteredLetters[readingIndex] : null;
  const activeTopicMeta = TOPIC_OPTIONS.find((item) => item.id === category) ?? TOPIC_OPTIONS[0];
  const hasDraft = Boolean(title.trim() || bodyText.trim() || postscript.trim());

  const previewMonogram = useMemo(() => {
    if (isAnonymous) {
      return category === 'Feedback' ? 'F' : category === 'Idea' ? 'I' : 'T';
    }
    const ch = authorName.trim().charAt(0).toUpperCase();
    return ch || 'R';
  }, [isAnonymous, authorName, category]);

  useEffect(() => {
    if (!activeLetter && !isComposeOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isComposeOpen) onCloseCompose();
        if (readingLetterId) setReadingLetterId(null);
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeLetter, isComposeOpen, onCloseCompose, readingLetterId]);

  const clearDraft = () => {
    setTitle('');
    setAuthorName('');
    setBodyText('');
    setPostscript('');
    setShowPostscript(false);
    setIsAnonymous(true);
    setFormError(null);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const submitLetter = async () => {
    if (isSubmitting) return;

    const trimmedTitle = title.trim();
    const trimmedBody = bodyText.trim();
    const trimmedAuthor = authorName.trim();

    if (!trimmedTitle) {
      setFormError('Vui lòng đặt tiêu đề cho bức thư của bạn.');
      return;
    }
    if (trimmedTitle.length > LETTER_CONSTRAINTS.titleMax) {
      setFormError(`Tiêu đề tối đa ${LETTER_CONSTRAINTS.titleMax} ký tự.`);
      return;
    }
    if (!trimmedBody) {
      setFormError('Vui lòng viết nội dung cho bức thư của bạn.');
      return;
    }
    if (!isAnonymous && !trimmedAuthor) {
      setFormError('Vui lòng nhập bút danh hoặc chọn chế độ Ẩn danh.');
      return;
    }
    if (!isAnonymous && trimmedAuthor.length > LETTER_CONSTRAINTS.authorMax) {
      setFormError(`Bút danh tối đa ${LETTER_CONSTRAINTS.authorMax} ký tự.`);
      return;
    }

    const paragraphs = trimmedBody
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, LETTER_CONSTRAINTS.contentMaxItems);

    if (paragraphs.length === 0) {
      setFormError('Vui lòng viết nội dung cho bức thư của bạn.');
      return;
    }

    const now = new Date();
    const formattedDate = `${String(now.getDate()).padStart(2, '0')} Tháng ${
      now.getMonth() + 1
    }, ${now.getFullYear()}`;

    const displayAuthor = isAnonymous ? 'Ẩn danh' : trimmedAuthor;
    const rawPreview =
      paragraphs[0].length > 145
        ? `${paragraphs[0].slice(0, 145).trim()}...`
        : paragraphs[0];

    setIsSubmitting(true);
    setFormError(null);

    try {
      const savedLetter = await createLetterInFirestore({
        number: `Thư số ${toRoman(letters.length + 1)}`,
        title: trimmedTitle,
        category,
        date: formattedDate,
        author: displayAuthor,
        isAnonymous,
        monogram: previewMonogram,
        preview: rawPreview,
        content: paragraphs,
        postscript: showPostscript && postscript.trim() ? postscript.trim() : undefined,
      });

      setActiveCategory('All');
      clearDraft();
      onCloseCompose();
      setStatusNotice(`Đã gửi bức thư “${savedLetter.title}” vào hộp thư.`);
      setReadingLetterId(savedLetter.id);
    } catch {
      setFormError('Không thể gửi thư lên hệ thống lúc này. Vui lòng thử lại sau nhé.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitLetter = (e: React.FormEvent) => {
    e.preventDefault();
    void submitLetter();
  };

  const trimmedLength = bodyText.trim().length;

  return (
    <section id="confessions" className="relative overflow-hidden pb-20 sm:pb-28">
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 sm:gap-7 mb-8 sm:mb-10">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] font-semibold text-[#8B526B] mb-3">
              <span>Hộp Thư Nhỏ</span>
              <span aria-hidden="true">·</span>
              <span>Correspondance Secrète</span>
            </p>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-[0.04em] text-[#452836]">
                Secret Letters
              </h1>
              <SatinBowBadge size="sm" className="-mt-1" />
            </div>
            <p className="mt-3.5 text-[15px] leading-relaxed text-[#6E4558]">
              Góc gửi tâm sự, góp ý trải nghiệm và đề xuất ý tưởng nhân vật cho Nhật &amp; Mây—mỗi lá thư đều được gấp gọn trên giấy hồng phấn và đóng dấu sáp hoa hồng.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCompose}
            className="ribbon-tag-btn inline-flex items-center justify-center gap-2.5 self-start lg:self-end bg-[#7A4A60] px-8 py-3 text-xs uppercase tracking-[0.22em] text-[#FFFFFF] hover:bg-[#965C76] active:scale-[0.98] transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B5B77]"
          >
            <Feather className="w-3.5 h-3.5" />
            <span>{hasDraft ? 'Tiếp Tục Bản Nháp' : 'Viết & Niêm Phong Thư'}</span>
          </button>
        </div>

        {/* Submission Confirmation Notice */}
        {statusNotice && (
          <div
            role="status"
            className="mb-8 flex items-center justify-between gap-4 rounded-sm border border-[#D4AEC0] bg-[#FFF9FB] px-5 py-3.5 text-sm text-[#452836] shadow-sm"
          >
            <span className="inline-flex items-center gap-2">
              <LocketHeart className="w-4 h-4 text-[#9B5B77]" />
              <span>{statusNotice}</span>
            </span>
            <button
              type="button"
              onClick={() => setStatusNotice(null)}
              aria-label="Đóng thông báo"
              className="text-[#8B526B] hover:text-[#452836] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Topic Category Filter Bar */}
        <div
          role="tablist"
          aria-label="Phân loại chủ đề Secret Letters"
          className="flex flex-nowrap overflow-x-auto sm:flex-wrap items-center gap-2 border-y border-[#DEC0CE] py-2.5 sm:py-3 mb-8 sm:mb-10 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {CONFESSION_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            const count = categoryCounts[cat] ?? 0;

            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(cat)}
                className={`min-h-[40px] sm:min-h-0 px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B5B77] ${
                  isSelected
                    ? 'bg-[#7A4A60] text-[#FFFFFF] font-medium'
                    : 'text-[#6E4558] hover:text-[#452836] hover:bg-[#FFF9FB]/90'
                }`}
              >
                {cat === 'All' ? 'Tất Cả' : cat}
                <span
                  className={`ml-2 tabular-nums ${
                    isSelected ? 'text-[#FCEAF1]' : 'text-[#9A6F82]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dusty-Rose Vintage Letters Grid */}
        {isLoadingLetters ? (
          <div className="rounded-sm border border-[#D8B4C3] bg-[#FFF9FB] px-8 py-14 text-center shadow-sm">
            <p className="font-serif italic text-xl text-[#6E4558]">
              Đang mở hộp thư...
            </p>
          </div>
        ) : filteredLetters.length === 0 ? (
          <div className="rounded-sm border border-[#D8B4C3] bg-[#FFF9FB] px-8 py-14 text-center shadow-sm">
            <p className="font-serif italic text-xl text-[#6E4558]">
              {activeCategory === 'All'
                ? 'Hộp thư hiện chưa có bức thư nào.'
                : `Chưa có bức thư nào được cất giữ trong mục ${activeCategory}.`}
            </p>
            <button
              type="button"
              onClick={onOpenCompose}
              className="mt-6 rounded-full bg-[#7A4A60] px-7 py-2.5 text-xs uppercase tracking-[0.22em] text-[#FFFFFF] hover:bg-[#965C76] active:scale-[0.98] transition-all cursor-pointer"
            >
              Viết Bức Thư Đầu Tiên
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch">
            {filteredLetters.map((letter, idx) => (
              <motion.article
                key={letter.id}
                role="button"
                tabIndex={0}
                onClick={() => setReadingLetterId(letter.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setReadingLetterId(letter.id);
                  }
                }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.14) }}
                className="group relative flex h-full flex-col justify-between rounded-sm border border-[#CFA6B7] bg-[#FFF9FB] shadow-[0_8px_20px_rgba(110,60,82,0.07)] p-4 sm:p-4.5 transition-colors duration-200 hover:border-[#9B5B77] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B5B77]"
              >
                {/* Delicate antique inner frame */}
                <div
                  className="pointer-events-none absolute inset-1.5 border border-[#EAD0DC]/80 z-0"
                  aria-hidden="true"
                />

                {/* Subtle stationery accents */}
                {idx % 3 === 0 ? (
                  <WashiTape
                    tone="kraft"
                    className="absolute -top-2 left-5 z-20 w-11 h-2.5 -rotate-[4deg]"
                  />
                ) : idx % 3 === 1 ? (
                  <BrassPaperclip className="absolute -top-3.5 right-5 z-20 w-3.5 h-7 text-[#B48A92] rotate-[8deg]" />
                ) : (
                  <WashiTape
                    tone="blush"
                    className="absolute -top-1.5 right-6 z-20 w-10 h-2.5 rotate-[3deg]"
                  />
                )}

                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm z-0" aria-hidden="true">
                  <PinkLinenSwatch
                    className={`absolute w-24 h-24 opacity-25 ${
                      idx % 2 === 0 ? '-top-5 -right-5' : '-bottom-5 -left-5'
                    }`}
                  />
                </div>

                <div className="relative z-10 min-w-0">
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div className="shrink-0 scale-90 origin-left">
                      <WaxSeal monogram={letter.monogram} size="sm" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[#8B526B]">
                        <span className="inline-flex items-center gap-1 rounded-xs bg-[#F8E4EC] px-1.5 py-0.5 font-semibold text-[#543142]">
                          <TopicIcon topic={letter.category} className="w-2.5 h-2.5 text-[#8B526B]" />
                          <span>{letter.category}</span>
                        </span>
                        <span className="tabular-nums text-[#9A6F82] truncate">{letter.date}</span>
                      </div>
                      <p className="mt-1 text-[11.5px] text-[#7A4D61] truncate">
                        Từ:{' '}
                        <span className="font-serif italic text-[13px] font-medium text-[#452836]">
                          {letter.isAnonymous ? 'Ẩn danh' : letter.author}
                        </span>
                      </p>
                    </div>
                  </div>

                  <h2 className="font-serif italic text-[1.18rem] sm:text-[1.24rem] font-normal text-[#452836] group-hover:text-[#8B4D68] transition-colors leading-snug line-clamp-2">
                    {letter.title}
                  </h2>

                  <p className="mt-1.5 text-[13px] leading-[1.65] text-[#563544] line-clamp-2">
                    {letter.preview}
                  </p>
                </div>

                <div className="relative z-10 mt-3.5 pt-2.5 border-t border-dashed border-[#DFBCCE] flex items-center justify-between gap-2">
                  <span className="font-serif italic text-[11px] text-[#9A6F82] truncate">
                    {CATEGORY_VIETNAMESE_SUB[letter.category] ?? letter.category}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#6E4558] font-semibold group-hover:text-[#8B4D68] transition-colors whitespace-nowrap shrink-0">
                    Mở →
                  </span>
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {/* Sheer Organza Ribbon Divider + Chapter Navigation */}
        <div className="mt-16 sm:mt-20 space-y-10">
          <OrganzaRibbonDivider />

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 border-t border-[#D8B4C3] pt-8">
            <button
              type="button"
              onClick={() => onNavigate('muses')}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center sm:justify-start gap-2 text-xs uppercase tracking-[0.22em] font-medium text-[#7A4D61] hover:text-[#452836] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại The Muses</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('residence')}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-2 border-b border-[#CFA6B7] pb-1 text-xs uppercase tracking-[0.22em] font-medium text-[#452836] hover:border-[#8B4D68] hover:text-[#8B4D68] transition-colors cursor-pointer"
            >
              <span>Về Trang Chủ The Residence</span>
            </button>
          </div>
        </div>
      </div>

      {/* READING ROOM MODAL (portaled to document.body so Navbar never overlaps it) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
          <AnimatePresence>
            {activeLetter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setReadingLetterId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#542E3E]/62 md:backdrop-blur-xs p-2.5 sm:p-6 overflow-y-auto"
          >
            <motion.article
              role="dialog"
              aria-modal="true"
              aria-labelledby="letter-reading-title"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-xl rounded-sm border border-[#CFA6B7] bg-[#FFF9FB] shadow-[0_24px_65px_rgba(88,44,64,0.34)] max-h-[90dvh] overflow-y-auto overflow-x-hidden"
            >
              <RuffleLaceTrim color="#F2E2E8" strokeColor="#D8B4C3" />

              <PinkFloralLaceEdge className="hidden sm:block absolute top-6 bottom-6 left-1 w-3.5 opacity-25" />
              <BotanicalCollageOverlay className="pointer-events-none absolute -bottom-8 -right-8 w-44 h-40 opacity-[0.22]" />
              <CalligraphyOverlay className="pointer-events-none absolute top-14 -right-6 w-44 h-40 opacity-[0.2]" />

              <button
                type="button"
                onClick={() => setReadingLetterId(null)}
                aria-label="Đóng bức thư"
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-30 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#CFA6B7] bg-[#FFFFFF] text-[#7A4D61] hover:border-[#8B4D68] hover:text-[#452836] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeLetter.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18 }}
                  className="relative z-10 px-5 pt-4 pb-6 sm:px-9 sm:pt-6 sm:pb-8"
                >
                  <div className="text-center pb-4 border-b border-dashed border-[#DFBCCE]">
                    <div className="flex justify-center mb-1.5">
                      <SatinBowBadge size="xs" className="w-8" />
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 text-[10.5px] uppercase tracking-[0.2em] text-[#8B526B] mb-2">
                      <span className="font-semibold text-[#452836]">{activeLetter.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeLetter.number}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{activeLetter.date}</span>
                    </div>

                    <h3
                      id="letter-reading-title"
                      className="font-serif italic text-2xl sm:text-3xl font-normal text-[#452836] leading-snug"
                    >
                      {activeLetter.title}
                    </h3>
                  </div>

                  <div className="py-5 space-y-4 text-[15px] leading-[1.82] text-[#3F2732]">
                    {activeLetter.content.map((paragraph, i) => (
                      <p key={i} className={i === 0 ? 'editorial-dropcap' : ''}>
                        {paragraph}
                      </p>
                    ))}

                    {activeLetter.postscript && (
                      <p className="pt-3.5 border-t border-dashed border-[#DFBCCE] font-serif italic text-base text-[#6E4558]">
                        {activeLetter.postscript}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#E6C9D5] flex items-center justify-between gap-4">
                    <div>
                      <p className="text-[9.5px] uppercase tracking-[0.24em] text-[#8B526B]">
                        Ký Tên
                      </p>
                      <p className="mt-0.5 font-serif italic text-xl text-[#452836]">
                        {activeLetter.isAnonymous ? 'Một Kẻ Ẩn Danh' : activeLetter.author}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <PressedFlowerSprig variant="rose" withTape={false} className="w-7 h-10 opacity-85" />
                      <WaxSeal monogram={activeLetter.monogram} size="sm" />
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E6C9D5] flex items-center justify-between text-xs uppercase tracking-[0.18em]">
                    <button
                      type="button"
                      disabled={readingIndex <= 0}
                      onClick={() => {
                        if (readingIndex > 0) {
                          setReadingLetterId(filteredLetters[readingIndex - 1].id);
                        }
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 font-medium text-[#6E4558] hover:text-[#452836] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Thư trước</span>
                    </button>
                    <button
                      type="button"
                      disabled={readingIndex >= filteredLetters.length - 1}
                      onClick={() => {
                        if (readingIndex < filteredLetters.length - 1) {
                          setReadingLetterId(filteredLetters[readingIndex + 1].id);
                        }
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1 font-medium text-[#6E4558] hover:text-[#452836] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>Thư kế tiếp</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>

      {/* OPTIMIZED COMPOSE LETTER MODAL */}
      <AnimatePresence>
        {isComposeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onCloseCompose}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#542E3E]/62 md:backdrop-blur-xs p-2.5 sm:p-6 overflow-y-auto"
          >
            <motion.form
              onSubmit={handleSubmitLetter}
              role="dialog"
              aria-modal="true"
              aria-labelledby="compose-letter-title"
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.985 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-2xl rounded-sm border border-[#CFA6B7] bg-[#FFF9FB] shadow-[0_24px_65px_rgba(88,44,64,0.34)] flex flex-col max-h-[92dvh] sm:max-h-[90vh] overflow-hidden"
            >
              <RuffleLaceTrim color="#F7E3EC" strokeColor="#D8B4C3" className="shrink-0" />

              {/* Compact Sticky Compose Header */}
              <div className="relative z-10 border-b border-[#E6C9D5] bg-[#FFF9FB] px-4 sm:px-8 pt-3 pb-3 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-0.5 sm:mb-1">
                    <span className="text-[10px] uppercase tracking-[0.24em] font-semibold text-[#8B526B]">
                      Secret Letters · Rêve Interdit
                    </span>
                    <SatinBowBadge size="xs" className="hidden sm:block w-8 opacity-95" />
                  </div>
                  <h3
                    id="compose-letter-title"
                    className="font-serif italic text-2xl sm:text-3xl font-normal text-[#452836]"
                  >
                    Viết &amp; Niêm Phong Thư
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  {hasDraft && (
                    <button
                      type="button"
                      onClick={clearDraft}
                      className="text-[11px] font-medium text-[#9A6F82] hover:text-[#A34269] transition-colors cursor-pointer whitespace-nowrap px-1.5"
                    >
                      Xóa nháp
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onCloseCompose}
                    aria-label="Đóng khung viết thư"
                    className="inline-flex h-10 w-10 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-[#CFA6B7] bg-[#FFFFFF] text-[#7A4D61] hover:border-[#8B4D68] hover:text-[#452836] transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Stationery Form Body */}
              <div className="relative flex-1 overflow-y-auto px-4 sm:px-8 py-4 sm:py-5 space-y-4">
                <CalligraphyOverlay className="pointer-events-none absolute -bottom-6 -right-6 w-44 h-40 opacity-[0.05]" />

                {/* 1. 3-Topic Segmented Selector */}
                <div className="relative z-10">
                  <span className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-[#6E4558] mb-2">
                    Chọn Chủ Đề
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {TOPIC_OPTIONS.map((topic) => {
                      const selected = category === topic.id;
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => setCategory(topic.id)}
                          className={`min-h-[44px] rounded-sm border px-2.5 py-2 text-left transition-all cursor-pointer ${
                            selected
                              ? 'border-[#7A4A60] bg-[#7A4A60] text-[#FFFFFF] shadow-sm'
                              : 'border-[#DFBCCE] bg-[#FFFFFF] text-[#452836] hover:border-[#9B5B77] hover:bg-[#FCEFF4]'
                          }`}
                        >
                          <div className="flex items-center justify-center sm:justify-start gap-1.5 font-medium text-xs">
                            <TopicIcon
                              topic={topic.id}
                              className={`w-3.5 h-3.5 shrink-0 ${
                                selected ? 'text-[#FCEAF1]' : 'text-[#8B526B]'
                              }`}
                            />
                            <span className="truncate">{topic.label}</span>
                          </div>
                          <p
                            className={`mt-0.5 text-[10.5px] leading-tight hidden sm:block ${
                              selected ? 'text-[#FCEAF1]' : 'text-[#7A4D61]'
                            }`}
                          >
                            {topic.hint}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Title + Sender & Anonymous Toggle */}
                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  <div className="sm:col-span-7">
                    <label
                      htmlFor="confession-title"
                      className="block text-[11px] uppercase tracking-[0.2em] font-semibold text-[#6E4558] mb-1.5"
                    >
                      Tiêu Đề
                    </label>
                    <input
                      id="confession-title"
                      type="text"
                      maxLength={LETTER_CONSTRAINTS.titleMax}
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        setFormError(null);
                      }}
                      placeholder={activeTopicMeta.placeholderTitle}
                      className="w-full min-h-[44px] sm:min-h-0 rounded-sm border border-[#D8B4C3] bg-[#FFFFFF] px-3.5 py-2.5 text-base sm:text-sm text-[#3F2732] placeholder:text-[#9A6F82] focus:border-[#8B4D68] focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="sm:col-span-5">
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="confession-author"
                        className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#6E4558]"
                      >
                        Người Gửi
                      </label>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isAnonymous}
                        onClick={() => {
                          setIsAnonymous((prev) => !prev);
                          setFormError(null);
                        }}
                        className={`inline-flex min-h-[32px] items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-xs border transition-colors cursor-pointer ${
                          isAnonymous
                            ? 'border-[#7A4A60] bg-[#7A4A60] text-[#FFFFFF]'
                            : 'border-[#D8B4C3] bg-[#FFFFFF] text-[#6E4558] hover:border-[#9B5B77]'
                        }`}
                      >
                        <span>Ẩn danh: {isAnonymous ? 'Bật' : 'Tắt'}</span>
                      </button>
                    </div>
                    <input
                      id="confession-author"
                      type="text"
                      disabled={isAnonymous}
                      maxLength={LETTER_CONSTRAINTS.authorMax}
                      value={isAnonymous ? 'Ẩn danh' : authorName}
                      onChange={(e) => {
                        setAuthorName(e.target.value);
                        setFormError(null);
                      }}
                      placeholder="Nhập tên hoặc bút danh..."
                      className="w-full min-h-[44px] sm:min-h-0 rounded-sm border border-[#D8B4C3] bg-[#FFFFFF] px-3.5 py-2.5 text-base sm:text-sm text-[#3F2732] placeholder:text-[#9A6F82] focus:border-[#8B4D68] focus:outline-none disabled:bg-[#F7E3EC] disabled:text-[#7A4D61] transition-colors"
                    />
                  </div>
                </div>

                {/* 3. Letter Content with Live Character Counter */}
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="confession-body"
                      className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#6E4558]"
                    >
                      Nội Dung Thư
                    </label>
                    <span className="text-[11px] tabular-nums font-medium text-[#8B526B]">
                      {trimmedLength} ký tự{hasDraft ? ' · Đã lưu nháp' : ''}
                    </span>
                  </div>
                  <textarea
                    id="confession-body"
                    rows={5}
                    value={bodyText}
                    onChange={(e) => {
                      setBodyText(e.target.value);
                      setFormError(null);
                    }}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                        e.preventDefault();
                        void submitLetter();
                      }
                    }}
                    placeholder={activeTopicMeta.placeholderBody}
                    className="w-full rounded-sm border border-[#D8B4C3] bg-[#FFFFFF] px-3.5 sm:px-4 py-3 text-base sm:text-sm leading-relaxed text-[#3F2732] placeholder:text-[#9A6F82] focus:border-[#8B4D68] focus:outline-none transition-colors resize-y min-h-[140px]"
                  />
                </div>

                {/* 4. Compact Optional Postscript Toggle */}
                <div className="relative z-10">
                  {!showPostscript ? (
                    <button
                      type="button"
                      onClick={() => setShowPostscript(true)}
                      className="inline-flex min-h-[40px] sm:min-h-0 items-center gap-1.5 text-xs font-medium text-[#8B526B] hover:text-[#452836] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm dòng tái bút (không bắt buộc)</span>
                    </button>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="confession-ps"
                          className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#6E4558]"
                        >
                          Tái Bút
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setShowPostscript(false);
                            setPostscript('');
                          }}
                          className="min-h-[32px] px-1 text-[11px] text-[#8B526B] hover:text-[#452836] cursor-pointer"
                        >
                          Bỏ tái bút
                        </button>
                      </div>
                      <input
                        id="confession-ps"
                        type="text"
                        maxLength={LETTER_CONSTRAINTS.postscriptMax}
                        value={postscript}
                        onChange={(e) => setPostscript(e.target.value)}
                        placeholder="Tái bút: Một dòng nhắn gửi cuối trang..."
                        className="w-full min-h-[44px] sm:min-h-0 rounded-sm border border-[#D8B4C3] bg-[#FFFFFF] px-3.5 py-2 text-base sm:text-sm text-[#3F2732] placeholder:text-[#9A6F82] focus:border-[#8B4D68] focus:outline-none transition-colors"
                      />
                    </div>
                  )}
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="relative z-10 rounded-sm border border-[#B85C80]/45 bg-[#FCEFF4] px-4 py-2.5 text-xs text-[#9B3B62] font-medium"
                  >
                    {formError}
                  </p>
                )}
              </div>

              {/* Sticky Bottom Footer with Live Wax Seal Preview */}
              <div className="relative z-10 border-t border-[#E6C9D5] bg-[#FFF9FB] px-4 sm:px-8 py-3 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
                <div className="flex items-center gap-2.5 text-xs text-[#6E4558]">
                  <WaxSeal monogram={previewMonogram} size="sm" />
                  <div className="leading-tight min-w-0">
                    <span className="block font-medium text-[#452836]">{category}</span>
                    <span className="block truncate text-[11px] text-[#8B526B]">
                      {isAnonymous ? 'Ẩn danh' : authorName.trim() || 'Chưa nhập tên'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 sm:gap-3 sm:ml-auto">
                  <button
                    type="button"
                    onClick={onCloseCompose}
                    className="min-h-[44px] sm:min-h-0 px-4 py-2 text-xs uppercase tracking-[0.18em] font-medium text-[#6E4558] hover:text-[#452836] transition-colors cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="ribbon-tag-btn flex-1 sm:flex-none inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-2 bg-[#7A4A60] px-5 sm:px-7 py-2.5 text-xs uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#FFFFFF] font-medium hover:bg-[#965C76] active:scale-[0.98] disabled:opacity-60 disabled:cursor-wait transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Feather className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Đang Niêm Phong...' : 'Niêm Phong & Gửi Thư'}</span>
                  </button>
                </div>
              </div>
            </motion.form>
          </motion.div>
        )}
          </AnimatePresence>
          </>,
          document.body
        )}
    </section>
  );
}
