import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Award, Crown, ExternalLink, Eye, Heart } from 'lucide-react';
import type { SalonPage } from '../App';
import { MUSES, SITE_ASSETS } from '../data/salonData';
import {
  BlingSparkle,
  BotanicalCollageOverlay,
  BrassPaperclip,
  CalligraphyOverlay,
  CircularLaceAvatar,
  LocketHeart,
  OrganzaRibbonDivider,
  PatisserieCakeMark,
  PearlStrand,
  PinkFloralLaceEdge,
  PinkLinenSwatch,
  PressedFlowerSprig,
  RuffleLaceTrim,
  SatinBowBadge,
  WashiTape,
  WaxSeal,
} from './Ornaments';

interface HomeResidenceProps {
  onNavigate: (page: SalonPage) => void;
  viewCounts: Record<string, number>;
  onOpenMuse: (museId: string) => void;
}

function formatViewCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return count.toLocaleString('vi-VN');
}

export function HomeResidence({ onNavigate, viewCounts, onOpenMuse }: HomeResidenceProps) {
  const [bannerError, setBannerError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});

  const topMuses = useMemo(() => {
    return [...MUSES]
      .sort((a, b) => {
        const diff = (viewCounts[b.id] ?? 0) - (viewCounts[a.id] ?? 0);
        if (diff !== 0) return diff;
        return a.index.localeCompare(b.index);
      })
      .slice(0, 3);
  }, [viewCounts]);

  return (
    <section id="residence" className="relative pb-12 sm:pb-16">
      {/* 1. MELANCHOLIC EDITORIAL BANNER */}
      <div className="relative mx-auto max-w-3xl lg:max-w-[780px] px-3.5 sm:px-6 pt-1 sm:pt-2">
        <div className="relative h-[22vh] min-h-[172px] sm:h-[26vh] sm:min-h-[215px] max-h-[255px] w-full overflow-hidden rounded-sm border border-[#CFA6B7]/85 bg-[#6B4154] shadow-[0_16px_40px_rgba(110,60,82,0.16)]">
            {!bannerError ? (
              <img
                src={SITE_ASSETS.banner}
                alt="Ảnh bìa động không gian cổ điển của Rêve Interdit"
                referrerPolicy="no-referrer"
                decoding="async"
                onError={() => setBannerError(true)}
                className="gloomy-photo h-full w-full object-cover object-center opacity-95"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#A66B84] via-[#7A4A60] to-[#5E3749]" />
            )}

            {/* Soft romantic rose-plum veil scrim */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(72,38,54,0.68) 0%, rgba(108,60,82,0.28) 44%, rgba(78,42,58,0.62) 100%)',
              }}
            />

            {/* Fine antique silver inner hairline */}
            <div
              className="pointer-events-none absolute inset-2 sm:inset-2.5 border border-[#E9DCE1]/40"
              aria-hidden="true"
            />

            <BlingSparkle className="hidden sm:block absolute top-8 left-8 w-3.5 h-3.5 text-[#F7F2F4]/80" />
            <BlingSparkle className="hidden sm:block absolute bottom-14 right-10 w-3.5 h-3.5 text-[#F7F2F4]/70" />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex flex-col items-center justify-center pb-[3rem] sm:pb-[4.25rem] lg:pb-[4.6rem] px-4 sm:px-5 text-center"
          >
            <h1 className="font-serif text-[1.55rem] sm:text-[2.1rem] lg:text-[2.55rem] font-light tracking-[0.12em] sm:tracking-[0.15em] text-[#FFFFFF] leading-[1.06] drop-shadow-[0_4px_18px_rgba(20,12,20,0.8)]">
              RÊVE INTERDIT
            </h1>
            <p className="mt-1 font-serif italic text-[11.5px] sm:text-[15px] tracking-[0.05em] sm:tracking-[0.06em] text-[#F7EDF2] drop-shadow-[0_2px_10px_rgba(20,12,20,0.8)]">
              formerly Nhật Chiếu Mây Trôi
            </p>
          </motion.div>

          <div className="absolute bottom-0 inset-x-0 z-10">
            <RuffleLaceTrim direction="top" color="#E9DCE1" strokeColor="#C8C1C7" />
          </div>
        </div>
      </div>

      {/* 2. CIRCULAR LACE & PEARL AVATAR */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 mx-auto max-w-3xl lg:max-w-[780px] flex flex-col items-center -mt-[74px] sm:-mt-[115px] lg:-mt-[125px] px-4 text-center"
      >
        <CircularLaceAvatar
          src={SITE_ASSETS.avatar}
          alt="Ảnh đại diện Rêve Interdit đóng khung ren ngọc trai cổ điển"
          hasError={avatarError}
          onError={() => setAvatarError(true)}
          sizeClass="w-[148px] h-[148px] sm:w-[230px] sm:h-[230px] lg:w-[250px] lg:h-[250px]"
        />

        <p className="mt-1 sm:mt-1.5 font-[family-name:var(--font-script)] text-[1.35rem] sm:text-[1.85rem] font-semibold tracking-[0.02em] text-[#643A4E] drop-shadow-[0_1px_0_rgba(255,255,255,0.9)]">
          Khoảng trời nhỏ của Nhật và Mây
        </p>
      </motion.div>

      {/* 3. GIỚI THIỆU (Responsive Stationery Diary Folio) */}
      <div className="relative mx-auto max-w-3xl lg:max-w-[780px] px-3.5 sm:px-6 pt-1 sm:pt-2">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          {/* Slightly offset backing scrap-paper layer for an organic bullet-journal spread feel */}
          <div
            className="pointer-events-none hidden sm:block absolute inset-x-1 top-3 bottom-1 rounded-sm border border-[#E2C2D0] bg-[#F7E5EC]/90 -rotate-[1.15deg] z-0"
            aria-hidden="true"
          />

          {/* Crown Satin Bow perched casually slightly off-center */}
          <div className="relative z-30 flex justify-center sm:justify-start sm:pl-16 -mb-3.5">
            <SatinBowBadge size="sm" className="-rotate-[4deg]" />
          </div>

          {/* Single asymmetric pressed flower tucked at bottom-left */}
          <PressedFlowerSprig
            variant="rose"
            className="hidden sm:block absolute -bottom-3 -left-5 w-11 h-16 z-30 -rotate-[18deg] opacity-82"
          />

          {/* Main Decorated Stationery Folio */}
          <div className="relative z-10 rounded-sm border border-[#CFA6B7]/90 bg-[#FFF9FB] shadow-[0_14px_36px_rgba(110,60,82,0.1)]">
            {/* Single casual paperclip on left & ONE asymmetric tilted tape on right */}
            <BrassPaperclip className="hidden sm:block absolute -top-4 left-7 w-5 h-10 text-[#B48A92] -rotate-[8deg] z-30" />
            <WashiTape
              tone="kraft"
              className="hidden sm:block absolute -top-2.5 right-10 w-15 h-3.5 rotate-[5deg] z-30"
            />

            {/* Delicate inner hairline border */}
            <div
              className="pointer-events-none absolute inset-1.5 sm:inset-2.5 border border-[#E6C9D5]/90 z-10"
              aria-hidden="true"
            />

            {/* Subtle bullet-journal page mark in top-right inner corner */}
            <span
              className="pointer-events-none hidden sm:block absolute top-4 right-5 z-20 font-[family-name:var(--font-script)] text-[13px] text-[#B37D95]/75 rotate-[2deg]"
              aria-hidden="true"
            >
              page 01 ♡
            </span>

            {/* Clipped background watermarks & lace edges */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-sm bg-[#FFF9FB] z-0" aria-hidden="true">
              <PinkFloralLaceEdge className="hidden sm:block absolute top-0 bottom-0 left-0.5 w-3.5 opacity-32" />
              <PinkFloralLaceEdge className="hidden sm:block absolute top-0 bottom-0 right-0.5 w-3.5 opacity-32 scale-x-[-1]" />
              <PinkLinenSwatch className="absolute -top-10 -left-10 w-52 h-52 opacity-30 -rotate-6" />
              <CalligraphyOverlay className="absolute top-14 -right-6 w-48 h-44 opacity-[0.28] rotate-6" />
              <BotanicalCollageOverlay className="absolute bottom-10 -left-6 w-48 h-40 opacity-[0.26]" />
            </div>

            <div className="relative z-20 px-5 sm:px-10 pt-4 sm:pt-5 pb-5 sm:pb-6 space-y-3.5 sm:space-y-4">
              {/* Header Greeting */}
              <div className="text-center space-y-1 border-b border-[#E6C9D5] pb-3">
                <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.28em] font-semibold text-[#8B526B]">
                  <BlingSparkle className="w-2.5 h-2.5 text-[#B4708E]" />
                  <span>Giới Thiệu · ☀️ &amp; ☁️</span>
                  <BlingSparkle className="w-2.5 h-2.5 text-[#B4708E]" />
                </div>

                <h2 className="font-[family-name:var(--font-script)] text-[2rem] sm:text-[2.65rem] font-semibold text-[#452836] leading-[1.15]">
                  Chúng tớ là Nhật và Mây ạ
                </h2>

                <p className="font-[family-name:var(--font-diary)] italic text-sm font-medium text-[#8B526B]">
                  („• ֊ •„)੭ ✧˖°
                </p>
              </div>

              {/* Paired Calling Cards (clean stacking on ultra-narrow phones) */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div className="relative rounded-sm border border-[#DEB8C8] bg-[#FCEFF4] px-3 sm:px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 shadow-[0_2px_8px_rgba(110,60,82,0.05)]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm sm:text-base shrink-0" aria-hidden="true">☀️</span>
                    <div className="min-w-0">
                      <span className="block text-[9.5px] uppercase tracking-[0.18em] font-medium text-[#8B526B]">
                        Đây là
                      </span>
                      <span className="font-[family-name:var(--font-editorial)] text-base sm:text-lg font-semibold text-[#452836]">
                        Nhật
                      </span>
                    </div>
                  </div>
                  <span className="font-[family-name:var(--font-diary)] text-[10.5px] sm:text-xs font-medium text-[#7A4D61] shrink-0 pl-6 sm:pl-0">
                    ( ˘ ᴗ ˘ )
                  </span>
                </div>

                <div className="relative rounded-sm border border-[#DEB8C8] bg-[#FCEFF4] px-3 sm:px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 shadow-[0_2px_8px_rgba(110,60,82,0.05)]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm sm:text-base shrink-0" aria-hidden="true">☁️</span>
                    <div className="min-w-0">
                      <span className="block text-[9.5px] uppercase tracking-[0.18em] font-medium text-[#8B526B]">
                        Đây là
                      </span>
                      <span className="font-[family-name:var(--font-editorial)] text-base sm:text-lg font-semibold text-[#452836]">
                        Mây
                      </span>
                    </div>
                  </div>
                  <span className="font-[family-name:var(--font-diary)] text-[10.5px] sm:text-xs font-medium text-[#7A4D61] shrink-0 pl-6 sm:pl-0">
                    ( ˘ ³˘)♥︎
                  </span>
                </div>
              </div>

              {/* Secret Code Illuminated Card (soft wine-rose instead of harsh dark charcoal) */}
              <div className="relative rounded-sm border border-[#9E657E] bg-gradient-to-br from-[#78495E] via-[#6A3E52] to-[#5D3547] px-3.5 sm:px-5 py-3.5 text-[#FFFFFF] shadow-[0_10px_24px_rgba(96,52,72,0.18)] overflow-hidden">
                <div
                  className="pointer-events-none absolute inset-1 border border-[#F5D6E3]/38"
                  aria-hidden="true"
                />
                <div className="relative z-10 space-y-2">
                  <p className="text-center font-[family-name:var(--font-editorial)] italic text-[13px] sm:text-base tracking-[0.04em] text-[#FFEBF3]">
                    ‧₊˚ ☁️⋅♡𓂃 ࣪ ִֶָ☾. Secret Code 𓂃 ࣪ ִֶָ☾.♡⋅☀️ ˚₊‧
                  </p>
                  <div className="space-y-1.5 font-[family-name:var(--font-diary)] text-[12.5px] sm:text-[13.5px] leading-relaxed text-[#FFF7FA]">
                    <p>
                      &gt; ⛅️⛅️⛅️🌥️ :{' '}
                      <span className="font-semibold text-[#FFFFFF]">3 nông 1 sâu</span>{' '}
                      <span className="text-[#F5D6E3]">( ⁄ ⁄•⁄ω⁄•⁄ ⁄ )</span>
                    </p>
                    <p>
                      &gt; 🌤️⛅️🌤️⛅️🌤️⛅️ :{' '}
                      <span className="font-semibold text-[#FFFFFF]">cowboy (Mây đeo strap on)</span>{' '}
                      <span className="text-[#F5D6E3]">(¬‿¬ )</span>
                    </p>
                    <p className="break-all sm:break-words">
                      &gt; ⛅️🌥️⛅️🌥️⛅️🌥️⛅️🌥️⛅️🌥️⛅️🌦️⛅️🌥️⛅️🌥️⛅️🌥️⛅️🌥️⛅️🌥️⛅️🌥️⛅️⛅️⛅️⛅️🌦️⛅️🌥️⛅️🌥️⛅️🌥️⛅️🌥️⛅️🌥️⛅️🌥️⛅️🌥️⛅️🌥️🌦️ :{' '}
                      <span className="font-semibold text-[#FFFFFF]">3 hiệp</span>{' '}
                      <span className="text-[#F5D6E3]">(×_×)⌒☆</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* About Us Dossier Block */}
              <div className="relative rounded-sm border border-[#E2BECE] bg-[#FDF1F6] px-3.5 sm:px-5 py-3.5 space-y-2">
                <div className="flex items-center justify-center gap-2.5">
                  <span className="h-[1px] w-7 bg-[#BA849C]/75" aria-hidden="true" />
                  <h3 className="font-[family-name:var(--font-editorial)] text-xs sm:text-sm font-semibold uppercase tracking-[0.24em] text-[#543142]">
                    ⋆⋅☆⋅⋆ About Us ⋆⋅☆⋅⋆
                  </h3>
                  <span className="h-[1px] w-7 bg-[#BA849C]/75" aria-hidden="true" />
                </div>

                <div className="space-y-1.5 font-[family-name:var(--font-diary)] text-[13px] sm:text-[13.5px] leading-[1.6] text-[#3F2732]">
                  <div>
                    <p className="font-semibold text-[#452836]">✦ Tên + Pronouns:</p>
                    <div className="pl-3 flex flex-wrap gap-x-4 gap-y-0.5 text-[#543142]">
                      <span>↳ ☀️ Nhật — <span className="italic">he/him</span></span>
                      <span>↳ ☁️ Mây — <span className="italic">she/her</span></span>
                    </div>
                  </div>
                  <p>
                    <span className="font-semibold text-[#452836]">✦ Tuổi:</span> 21+ (Mây hơn tuổi Nhật ạ){' '}
                    <span className="text-[#9B5B77]">( ˘͈ ᵕ ˘͈♡)</span>
                  </p>
                  <p>
                    <span className="font-semibold text-[#452836]">✦ Thể loại:</span> Char không tam quan, không đạo đức, bịnh quạn, nhiều sếch.
                  </p>
                  <div className="rounded-sm border border-[#D49EB4] bg-[#FFFFFF] px-3 py-1.5 text-[12.5px] sm:text-[13px] font-semibold text-[#7A3F59]">
                    ⚠️ Rất không recommend cho các bạn nhỏ chưa đủ tuổi ạaa (｡•́︿•̀｡)
                  </div>
                </div>
              </div>

              {/* Note Nhỏ & Closing */}
              <div className="relative pt-0.5 space-y-2.5 text-center">
                <PearlStrand />

                <div className="flex items-center justify-center gap-2">
                  <PatisserieCakeMark className="w-5 h-5 text-[#9B5B77]" />
                  <h3 className="font-[family-name:var(--font-editorial)] text-xs sm:text-sm font-semibold uppercase tracking-[0.24em] text-[#7A455C]">
                    ⋆⋅⚠️⋅⋆ Note Nhỏ ⋆⋅⚠️⋅⋆
                  </h3>
                  <PatisserieCakeMark className="w-5 h-5 text-[#9B5B77]" />
                </div>

                <div className="space-y-1.5 text-left font-[family-name:var(--font-diary)] text-[13px] sm:text-[13.5px] leading-[1.65] text-[#3F2732] bg-[#FDF1F6] border border-[#E2BECE] rounded-sm px-3.5 sm:px-4 py-3">
                  <p>
                    ˚₊‧꒰ა Bởi vì chủ đề nặng đô nên bọn mình sẽ đặt pass, mọi người khi truy cập hãy tự nhận thức và hiểu rõ mình đang làm gì nha. (・_・;)
                  </p>
                  <p>
                    ˚₊‧꒰ა Chúng tớ sẽ không chịu trách nhiệm cho bất kỳ hành vi cố tình truy cập khi chưa đủ tuổi hay các vấn đề phát sinh tương tự đâu ạ.
                  </p>
                </div>

                <div className="pt-1 space-y-0.5">
                  <p className="font-[family-name:var(--font-script)] text-[1.5rem] sm:text-[1.75rem] font-semibold text-[#4E2C3B] leading-snug">
                    Mong mọi người ủng hộ khoảng trời nhỏ này nhaa~
                  </p>
                  <p className="font-[family-name:var(--font-diary)] text-xs font-medium text-[#8B526B]">
                    ( ∩´͈ ᐜ `͈∩) ˚ ༘♡ ⋆｡˚
                  </p>
                </div>

                <div className="pt-2 flex flex-col items-center gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg mx-auto">
                    <a
                      href="https://www.facebook.com/profile.php?id=61597832558227"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative flex items-center justify-between gap-3 rounded-sm border border-[#6E4054] bg-gradient-to-b from-[#7C4C62] to-[#61384A] px-4 py-3 text-left text-[#FFF8FB] shadow-[0_8px_18px_rgba(97,56,74,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(97,56,74,0.24)] active:translate-y-0"
                    >
                      <span
                        className="pointer-events-none absolute inset-[3px] border border-[#FCEAF1]/28 rounded-[1px]"
                        aria-hidden="true"
                      />
                      <div className="relative z-10 min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F5D6E3]">
                          Facebook
                        </p>
                        <p className="mt-0.5 font-serif italic text-[14px] leading-snug text-[#FFFFFF] truncate">
                          Nhật Chiếu Mây Trôi
                        </p>
                      </div>
                      <ExternalLink className="relative z-10 w-3.5 h-3.5 shrink-0 text-[#F5D6E3] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>

                    <a
                      href="https://discord.gg/PQXWDP2GE7"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group relative flex items-center justify-between gap-3 rounded-sm border border-[#CFA6B7] bg-gradient-to-b from-[#FFFFFF] to-[#FCF0F5] px-4 py-3 text-left text-[#4E2C3B] shadow-[0_8px_18px_rgba(110,60,82,0.09)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9B5B77] hover:shadow-[0_12px_24px_rgba(110,60,82,0.14)] active:translate-y-0"
                    >
                      <span
                        className="pointer-events-none absolute inset-[3px] border border-[#E8CCD8]/80 rounded-[1px]"
                        aria-hidden="true"
                      />
                      <div className="relative z-10 min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8B526B]">
                          Discord
                        </p>
                        <p className="mt-0.5 font-serif italic text-[13.5px] leading-snug text-[#4E2C3B]">
                          ở nơi mộng đẹp, có nắng, có mây.
                        </p>
                      </div>
                      <ExternalLink className="relative z-10 w-3.5 h-3.5 shrink-0 text-[#9B5B77] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>

                  <WaxSeal monogram="R" size="sm" />
                </div>
              </div>
            </div>

            <RuffleLaceTrim color="#F2E2E8" strokeColor="#D8B4C3" />
          </div>

          {/* 4. TOP LƯỢT XEM (Award Podium — Bục nhận giải, no numeric 1/2/3 badges) */}
          <div className="relative z-10 mt-6 rounded-sm border border-[#CFA6B7] bg-[#FFF9FB] shadow-[0_14px_34px_rgba(110,60,82,0.1)] overflow-hidden">
            {/* Velvet Header Ribbon */}
            <div className="relative bg-gradient-to-r from-[#78495E] via-[#6B3F53] to-[#78495E] px-3.5 sm:px-6 py-3 sm:py-3.5 text-[#FFFFFF]">
              <div
                className="pointer-events-none absolute inset-1 border border-[#FCEAF1]/28"
                aria-hidden="true"
              />
              <BlingSparkle className="pointer-events-none hidden sm:block absolute top-2.5 left-4 w-3 h-3 text-[#FCEAF1]/75" />
              <BlingSparkle className="pointer-events-none hidden sm:block absolute bottom-2.5 right-4 w-3 h-3 text-[#FCEAF1]/65" />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                  <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full border border-[#F5D6E3]/50 bg-[#FFFFFF]/12 text-[#FFE6F0] shadow-xs">
                    <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.2em] sm:tracking-[0.26em] text-[#F5D6E3] font-medium truncate">
                      Hall of Allure · Bục Vinh Danh
                    </p>
                    <h2 className="font-serif text-[1.22rem] sm:text-[1.55rem] font-normal tracking-[0.04em] text-[#FFFFFF] leading-tight">
                      Top Lượt Xem
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('muses')}
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#FCEAF1]/40 bg-[#FFFFFF]/10 px-2.5 sm:px-3 py-1 text-[9.5px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.18em] font-medium text-[#FFF7FA] hover:bg-[#FFFFFF]/22 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Xem tất cả</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Stepped Award Podium Stage */}
            <div className="relative px-2.5 sm:px-6 pt-5 sm:pt-7 pb-0 bg-[radial-gradient(ellipse_at_top,#FCEAF1_0%,#FDF5F8_55%,#FFF9FB_100%)] overflow-hidden">
              <BlingSparkle className="pointer-events-none absolute top-4 left-6 sm:left-14 w-3 h-3 text-[#C99562]/55" />
              <BlingSparkle className="pointer-events-none absolute top-7 right-6 sm:right-14 w-2.5 h-2.5 text-[#BA7E9A]/60" />

              {(() => {
                // Visual podium order:
                // 3 items: [2nd (left), 1st (center tallest), 3rd (right)]
                // 2 items: [1st (left tallest), 2nd (right)]
                // 1 item:  [1st (center)]
                const podiumSlots =
                  topMuses.length >= 3
                    ? [
                        { muse: topMuses[1], rank: 1 },
                        { muse: topMuses[0], rank: 0 },
                        { muse: topMuses[2], rank: 2 },
                      ]
                    : topMuses.map((muse, rank) => ({ muse, rank }));

                return (
                  <div
                    className={`relative z-10 mx-auto flex items-end justify-center ${
                      podiumSlots.length === 1
                        ? 'max-w-[200px]'
                        : podiumSlots.length === 2
                        ? 'max-w-[360px] sm:max-w-[440px] gap-4 sm:gap-7'
                        : 'max-w-[580px] gap-2 sm:gap-4'
                    }`}
                  >
                    {podiumSlots.map(({ muse, rank }) => {
                      const count = viewCounts[muse.id] ?? 0;
                      const isFirst = rank === 0;
                      const isSecond = rank === 1;
                      const hasImg = Boolean(muse.image) && !failedThumbIds[muse.id];

                      const portraitSizeClass = isFirst
                        ? 'w-[92px] sm:w-[126px]'
                        : isSecond
                        ? 'w-[78px] sm:w-[106px]'
                        : 'w-[68px] sm:w-[96px]';

                      const pedestalHeightClass = isFirst
                        ? 'h-[62px] sm:h-[82px]'
                        : isSecond
                        ? 'h-[42px] sm:h-[56px]'
                        : 'h-[28px] sm:h-[38px]';

                      return (
                        <button
                          key={muse.id}
                          type="button"
                          onClick={() => onOpenMuse(muse.id)}
                          aria-label={`Mở hồ sơ của ${muse.name}`}
                          className="group flex flex-1 min-w-0 flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B5B77]"
                        >
                          {/* Floating Emblem Badge (Crown / Award / Heart — no digits) */}
                          <div className="mb-1.5 sm:mb-2 flex items-center justify-center transition-transform duration-300 group-hover:-translate-y-1">
                            {isFirst ? (
                              <span className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#D9A76E] via-[#F0CC9A] to-[#B77F45] text-[#FFFFFF] shadow-[0_4px_12px_rgba(183,127,69,0.42)] ring-2 ring-[#FFF8FB]">
                                <Crown className="w-4 h-4 sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
                              </span>
                            ) : isSecond ? (
                              <span className="inline-flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#C89AAE] via-[#E1BECE] to-[#A67188] text-[#FFFFFF] shadow-[0_3px_10px_rgba(154,102,124,0.32)] ring-2 ring-[#FFF8FB]">
                                <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                              </span>
                            ) : (
                              <span className="inline-flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full border border-[#DFC0CD] bg-[#FCEFF4] text-[#9E657E] shadow-xs ring-2 ring-[#FFF8FB]">
                                <Heart className="w-3 h-3 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                              </span>
                            )}
                          </div>

                          {/* Framed Portrait perched on the pedestal */}
                          <div
                            className={`relative ${portraitSizeClass} aspect-[4/5] shrink-0 overflow-hidden rounded-[3px] border-2 bg-[#FFF9FB] p-[3px] shadow-[0_10px_22px_rgba(96,52,72,0.16)] transition-transform duration-300 group-hover:-translate-y-1 ${
                              isFirst
                                ? 'border-[#C99562] shadow-[0_12px_26px_rgba(183,127,69,0.28)]'
                                : isSecond
                                ? 'border-[#C793AA]'
                                : 'border-[#DEC0CE]'
                            }`}
                          >
                            <div className="h-full w-full overflow-hidden rounded-[1px] bg-[#F2E2E8]">
                              {hasImg ? (
                                <img
                                  src={muse.image}
                                  alt={`Ảnh ${muse.name}`}
                                  loading="lazy"
                                  decoding="async"
                                  onError={() =>
                                    setFailedThumbIds((prev) => ({ ...prev, [muse.id]: true }))
                                  }
                                  className={`h-full w-full transition-transform duration-300 group-hover:scale-105 ${
                                    muse.imageFit === 'contain'
                                      ? `object-contain ${muse.imageBackdropClass ?? 'bg-[#F5E8EE]'}`
                                      : 'object-cover object-top'
                                  }`}
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center bg-[#F4E1E9] text-[#8B526B]">
                                  <BlingSparkle className="w-4 h-4" />
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Character Name */}
                          <p
                            className={`mt-2 w-full px-0.5 text-center font-[family-name:var(--font-editorial)] leading-tight line-clamp-2 min-h-[2.3em] transition-colors ${
                              isFirst
                                ? 'text-[12px] sm:text-[14.5px] font-bold text-[#452836] group-hover:text-[#8B4D68]'
                                : 'text-[11px] sm:text-[13px] font-semibold text-[#5A3546] group-hover:text-[#8B4D68]'
                            }`}
                          >
                            {muse.name}
                          </p>

                          {/* Stepped Pedestal Block */}
                          <div
                            className={`relative mt-1.5 w-full ${pedestalHeightClass} rounded-t-[4px] border border-b-0 flex flex-col items-center justify-center px-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] ${
                              isFirst
                                ? 'border-[#C58E5B] bg-gradient-to-b from-[#9A5875] via-[#7A445C] to-[#63354A] text-[#FFFFFF]'
                                : isSecond
                                ? 'border-[#C99DB0] bg-gradient-to-b from-[#EED2DE] via-[#E4C2D1] to-[#D9B0C2] text-[#4A2938]'
                                : 'border-[#DEC0CE] bg-gradient-to-b from-[#F8E7EE] via-[#F2DAE4] to-[#EBD0DC] text-[#5C3748]'
                            }`}
                          >
                            <div
                              className={`pointer-events-none absolute inset-1 border-b-0 border ${
                                isFirst ? 'border-[#F7DFB8]/38' : 'border-[#FFFFFF]/55'
                              }`}
                              aria-hidden="true"
                            />
                            <span
                              className={`relative z-10 inline-flex items-center gap-1 text-[11px] sm:text-[13px] font-semibold tabular-nums ${
                                isFirst ? 'text-[#FFF4DE]' : 'text-[#543142]'
                              }`}
                            >
                              <Eye
                                className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                                  isFirst ? 'text-[#F0CC9A]' : 'text-[#9A5F79]'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{formatViewCount(count)}</span>
                            </span>
                            <span
                              className={`hidden sm:block relative z-10 mt-0.5 text-[8.5px] uppercase tracking-[0.18em] ${
                                isFirst ? 'text-[#F5D6E3]/85' : 'text-[#8B576D]'
                              }`}
                            >
                              lượt xem
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Stage Floor Base Bar */}
              <div className="relative z-20 -mx-2.5 sm:-mx-6 h-2.5 bg-gradient-to-r from-[#C894AB] via-[#8F536E] to-[#C894AB] border-t border-[#FCEAF1]/60" />
            </div>
            <RuffleLaceTrim color="#F4E3EA" strokeColor="#D8B4C3" />
          </div>

          {/* Chapter Doors to Separate Pages */}
          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4">
            <button
              type="button"
              onClick={() => onNavigate('muses')}
              className="group flex min-h-[68px] items-center justify-between gap-4 rounded-sm border border-[#9E657E] bg-gradient-to-r from-[#78495E] to-[#683E51] px-5 py-3.5 text-left text-[#FFFFFF] hover:from-[#8C566E] hover:to-[#78495E] active:scale-[0.99] transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B5B77] shadow-sm"
            >
              <div>
                <span className="block text-[10px] uppercase tracking-[0.26em] text-[#F5D6E3]">
                  Trang Tiếp Theo · 01
                </span>
                <span className="mt-0.5 block font-serif text-lg sm:text-xl tracking-[0.04em]">
                  The Muses
                </span>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0 text-[#FCEAF1] transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('confessions')}
              className="group flex min-h-[68px] items-center justify-between gap-4 rounded-sm border border-[#CFA6B7] bg-[#FFF9FB] px-5 py-3.5 text-left text-[#452836] hover:border-[#9B5B77] hover:bg-[#FCEFF4] active:scale-[0.99] transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B5B77] shadow-sm"
            >
              <div>
                <span className="block text-[10px] uppercase tracking-[0.26em] text-[#8B526B]">
                  Hộp Thư Cấm · 02
                </span>
                <span className="mt-0.5 inline-flex items-center gap-2 font-serif text-lg sm:text-xl tracking-[0.04em]">
                  <span>Secret Letters</span>
                  <LocketHeart className="w-3.5 h-3.5 text-[#9B5B77]" />
                </span>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0 text-[#9B5B77] transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </motion.div>

        {/* Sheer Organza Ribbon Closing Flourish */}
        <div className="mt-10 sm:mt-12">
          <OrganzaRibbonDivider />
        </div>
      </div>
    </section>
  );
}
