import React from 'react';
import { SITE_ASSETS } from '../data/salonData';

/**
 * 1. Gloomy Satin Bow Cutout (transparent PNG)
 */
interface SatinBowBadgeProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export function SatinBowBadge({ size = 'md', className = '' }: SatinBowBadgeProps) {
  const dims: Record<NonNullable<SatinBowBadgeProps['size']>, string> = {
    xs: 'w-11',
    sm: 'w-14',
    md: 'w-20',
    lg: 'w-28',
  };

  return (
    <img
      src={SITE_ASSETS.gloomySatinBow}
      alt=""
      aria-hidden="true"
      className={`pointer-events-none select-none h-auto object-contain drop-shadow-[0_4px_10px_rgba(51,40,50,0.2)] ${dims[size]} ${className}`}
    />
  );
}

/**
 * 3. Circular Scallop Lace & Pearl Avatar Frame (User's Image 2 cutout)
 * Wraps a circular portrait cleanly inside the pearl & lace ring with bow, silver chains & key.
 */
interface CircularLaceAvatarProps {
  src: string;
  alt: string;
  hasError?: boolean;
  onError?: () => void;
  sizeClass?: string;
}

export function CircularLaceAvatar({
  src,
  alt,
  hasError = false,
  onError,
  sizeClass = 'w-44 h-44 sm:w-52 sm:h-52',
}: CircularLaceAvatarProps) {
  return (
    <div className={`relative select-none ${sizeClass}`}>
      {/* Soft circular backdrop halo tucked inside the wreath */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[64%] h-[64%] rounded-full bg-[#F7F2F4]/90 shadow-[0_12px_32px_rgba(51,40,50,0.22)]"
        aria-hidden="true"
      />

      {/* Circular Avatar Photo tucked cleanly inside the lace, satin ribbon & pearl wreath */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-[63%] h-[63%] overflow-hidden rounded-full bg-[#F7F2F4]">
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={onError}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-serif italic text-2xl text-[#725966]">
            R.I
          </div>
        )}
      </div>

      {/* Transparent Lace, Satin Ribbon, Pearl & Dried Rosebud Wreath Overlay */}
      <img
        src={SITE_ASSETS.circularLaceAvatarFrame}
        alt=""
        aria-hidden="true"
        className="pointer-events-none relative z-20 h-full w-full object-contain drop-shadow-[0_6px_16px_rgba(51,40,50,0.22)]"
      />
    </div>
  );
}

/**
 * 3. Carved White Plaster Antique Frame
 */
interface SilverRosePortraitFrameProps {
  children: React.ReactNode;
  overlayContent?: React.ReactNode;
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

export function SilverRosePortraitFrame({
  children,
  overlayContent,
  className = '',
  onClick,
  ariaLabel,
}: SilverRosePortraitFrameProps) {
  const interactiveProps = onClick
    ? {
        role: 'button' as const,
        tabIndex: 0,
        'aria-label': ariaLabel,
        onClick,
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        },
      }
    : {};

  return (
    <div
      {...interactiveProps}
      className={`relative aspect-[542/724] w-full select-none ${
        onClick ? 'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#725966]' : ''
      } ${className}`}
    >
      {/* Inner Rectangular Portrait Aperture tucked behind white carved molding */}
      <div className="absolute top-[14%] bottom-[15%] left-[18.5%] right-[19.5%] z-10 overflow-hidden bg-[#332832] shadow-[inset_0_0_20px_rgba(51,40,50,0.42)]">
        {children}

        {overlayContent && (
          <div className="pointer-events-none absolute inset-0 z-10">{overlayContent}</div>
        )}
      </div>

      {/* Carved White Plaster Frame Overlay */}
      <img
        src={SITE_ASSETS.whiteBaroqueFrame}
        alt=""
        aria-hidden="true"
        className="pointer-events-none relative z-20 h-full w-full object-fill drop-shadow-[0_12px_26px_rgba(51,40,50,0.2)]"
      />
    </div>
  );
}

/**
 * 4. Layered Coquette / Bullet-Journal Portrait Frame
 * Wraps the full photo width cleanly (no aggressive cropping) with cream matting,
 * double hairline border, delicate corner filigree flourishes, tiny pearl accents,
 * and an optional subtle caption line below like a treasured vintage print.
 */
interface CoquettePortraitFrameProps {
  children: React.ReactNode;
  caption?: string;
  aspectClass?: string;
  compact?: boolean;
  tone?: 'paper' | 'velvet';
  className?: string;
}

export function CoquettePortraitFrame({
  children,
  caption,
  aspectClass = 'aspect-[3/4]',
  compact = false,
  tone = 'paper',
  className = '',
}: CoquettePortraitFrameProps) {
  const outerBorder =
    tone === 'velvet'
      ? 'border-[#FCEAF1]/65 bg-[#FFF9FB] shadow-[0_12px_28px_rgba(54,22,38,0.34)]'
      : 'border-[#D9B1C2] bg-[#FFFFFF] shadow-[0_10px_24px_rgba(96,52,72,0.13)]';

  const cornerColor = tone === 'velvet' ? '#B97A94' : '#C68FA6';

  const cornerSvg = (posClass: string, transform: string) => (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute w-4 h-4 sm:w-5 sm:h-5 ${posClass} ${transform}`}
    >
      <path
        d="M2 22V8C2 4.686 4.686 2 8 2H22"
        stroke={cornerColor}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M6 16V10C6 7.79 7.79 6 10 6H16"
        stroke={cornerColor}
        strokeWidth="0.7"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <circle cx="5.2" cy="5.2" r="1.4" fill={cornerColor} />
    </svg>
  );

  return (
    <div
      className={`relative rounded-[3px] border ${outerBorder} ${
        compact ? 'p-1.5 sm:p-2' : 'p-2.5 sm:p-3'
      } ${caption && !compact ? 'pb-3.5 sm:pb-4' : ''} ${className}`}
    >
      {/* Subtle outer blush hairline offset inside mat */}
      <div
        className="pointer-events-none absolute inset-[4px] border border-[#EED5E0]/90 rounded-[2px]"
        aria-hidden="true"
      />

      {/* Four dainty filigree corner flourishes */}
      {!compact && (
        <>
          {cornerSvg('top-1.5 left-1.5', '')}
          {cornerSvg('top-1.5 right-1.5', 'scale-x-[-1]')}
          {cornerSvg('bottom-1.5 left-1.5', 'scale-y-[-1]')}
          {cornerSvg('bottom-1.5 right-1.5', 'scale-[-1]')}
        </>
      )}

      {/* Subtle side pearl pin dots */}
      {!compact && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[3px] top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#FFF7FA] border border-[#C894AA] shadow-xs"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-[3px] top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#FFF7FA] border border-[#C894AA] shadow-xs"
          />
        </>
      )}

      {/* Photo Aperture (keeps full width so side-by-side portraits stay intact) */}
      <div
        className={`relative z-10 w-full ${aspectClass} overflow-hidden rounded-[2px] border border-[#E5C8D5] bg-[#6B4154] shadow-[inset_0_1px_6px_rgba(68,30,48,0.18)]`}
      >
        {children}
      </div>

      {/* Delicate instant-print style caption below photo */}
      {caption && !compact && (
        <p className="relative z-10 mt-2 text-center font-serif italic text-[11px] sm:text-[11.5px] tracking-[0.06em] text-[#7A4A60] truncate px-2">
          {caption}
        </p>
      )}
    </div>
  );
}

/**
 * 5. Desaturated Sheer Organza Wavy Ribbon Divider
 */
interface OrganzaRibbonDividerProps {
  className?: string;
  compact?: boolean;
}

export function OrganzaRibbonDivider({
  className = '',
  compact = false,
}: OrganzaRibbonDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none flex items-center justify-center ${className}`}
    >
      <img
        src={SITE_ASSETS.organzaRibbonBow}
        alt=""
        className={`w-full h-auto object-contain saturate-[0.55] opacity-85 ${
          compact ? 'max-w-[240px]' : 'max-w-[400px]'
        }`}
      />
    </div>
  );
}

/**
 * 6. Desaturated Vertical Rose Floral Lace Cutout
 */
export function PinkFloralLaceEdge({ className = '' }: { className?: string }) {
  return (
    <img
      src={SITE_ASSETS.pinkFloralLace}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      className={`pointer-events-none select-none object-cover object-center saturate-[0.75] opacity-75 ${className}`}
    />
  );
}

/**
 * 7. Vintage Rosy Calligraphy Script Artifact (blends seamlessly via mix-blend-multiply)
 */
export function CalligraphyOverlay({
  className = '',
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <img
      src={SITE_ASSETS.vintageCalligraphy}
      alt=""
      aria-hidden="true"
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      className={`pointer-events-none select-none object-contain mix-blend-multiply ${className}`}
    />
  );
}

/**
 * 8. Botanical Floral & Baroque Scrollwork Stamp Artifact (blends seamlessly via mix-blend-multiply)
 */
export function BotanicalCollageOverlay({
  className = '',
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <img
      src={SITE_ASSETS.botanicalStamp}
      alt=""
      aria-hidden="true"
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      className={`pointer-events-none select-none object-contain mix-blend-multiply ${className}`}
    />
  );
}

/**
 * 9. Feathered Rose-Pink Linen Gauze Swatch Artifact (blends seamlessly via mix-blend-multiply)
 */
export function PinkLinenSwatch({
  className = '',
  priority = false,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <img
      src={SITE_ASSETS.pinkLinenSwatch}
      alt=""
      aria-hidden="true"
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      className={`pointer-events-none select-none object-contain mix-blend-multiply ${className}`}
    />
  );
}

/**
 * 10. Wilted Dried Rose / Faded Lavender Botanical Sprig
 */
interface PressedFlowerProps {
  variant?: 'rose' | 'lavender';
  withTape?: boolean;
  className?: string;
}

export function PressedFlowerSprig({
  variant = 'rose',
  withTape = false,
  className = '',
}: PressedFlowerProps) {
  const hasPosition = /\b(absolute|fixed|sticky|relative)\b/.test(className);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none inline-flex items-center justify-center ${
        hasPosition ? '' : 'relative'
      } ${className}`}
    >
      {variant === 'rose' ? (
        <svg viewBox="0 0 88 128" fill="none" className="w-full h-full text-[#725966]">
          <path
            d="M44 118C43 96 47 74 44 48C43 40 46 34 50 32"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
          />
          <path
            d="M45 86C35 84 28 79 25 73C33 73 40 77 45 83"
            fill="#D7C6CD"
            stroke="currentColor"
            strokeWidth="0.85"
          />
          <path
            d="M44 74C54 72 61 67 64 60C56 60 49 64 44 70"
            fill="#D7C6CD"
            stroke="currentColor"
            strokeWidth="0.85"
          />
          <path
            d="M48 48C38 46 33 36 37 26C41 19 46 18 49 21C52 18 57 19 60 26C63 36 58 46 48 48Z"
            fill="#D7C6CD"
            fillOpacity="0.82"
            stroke="#725966"
            strokeWidth="0.95"
          />
          <path
            d="M42 34C44 27 49 26 52 29C55 32 52 38 47 38C44 38 43 34 46 32"
            stroke="#725966"
            strokeWidth="0.85"
            strokeLinecap="round"
          />
          <path
            d="M24 98C21 95 22 90 26 89C29 91 29 96 24 98Z"
            fill="#D7C6CD"
            fillOpacity="0.72"
            stroke="#A69AA5"
            strokeWidth="0.7"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 80 128" fill="none" className="w-full h-full text-[#725966]">
          <path d="M40 120C39 92 41 64 40 24" stroke="currentColor" strokeWidth="0.95" strokeLinecap="round" />
          <path d="M40 94C30 88 26 80 25 74" stroke="currentColor" strokeWidth="0.75" />
          <path d="M40 84C50 78 54 70 55 64" stroke="currentColor" strokeWidth="0.75" />
          {[22, 31, 40, 49, 58, 67].map((y, idx) => (
            <g key={y}>
              <ellipse
                cx={idx % 2 === 0 ? 35 : 45}
                cy={y}
                rx="3.2"
                ry="4.8"
                transform={`rotate(${idx % 2 === 0 ? -18 : 18} ${idx % 2 === 0 ? 35 : 45} ${y})`}
                fill="#C8C1C7"
                fillOpacity="0.78"
                stroke="#725966"
                strokeWidth="0.75"
              />
              <ellipse
                cx={idx % 2 === 0 ? 44 : 36}
                cy={y + 3}
                rx="2.6"
                ry="4"
                transform={`rotate(${idx % 2 === 0 ? 18 : -18} ${idx % 2 === 0 ? 44 : 36} ${y + 3})`}
                fill="#E9DCE1"
                stroke="#A69AA5"
                strokeWidth="0.7"
              />
            </g>
          ))}
        </svg>
      )}

      {withTape && (
        <span className="washi-tape absolute bottom-6 left-1/2 -translate-x-1/2 -rotate-12 w-11 h-3 block" />
      )}
    </div>
  );
}

export function WashiTape({
  className = 'w-16 h-3.5 -rotate-3',
  tone = 'blush',
}: {
  className?: string;
  tone?: 'blush' | 'kraft';
}) {
  const toneClass = tone === 'kraft' ? 'washi-tape-kraft' : 'washi-tape';
  return (
    <span
      aria-hidden="true"
      className={`${toneClass} pointer-events-none select-none inline-block ${className}`}
    />
  );
}

/**
 * Delicate rose-gold wire paperclip accent for relaxed bullet-journal spreads.
 */
export function BrassPaperclip({ className = 'w-5 h-10 text-[#B48A92]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 56"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none drop-shadow-[0_2px_3px_rgba(96,52,72,0.18)] ${className}`}
    >
      <path
        d="M9 17V39C9 45.2 12.2 50 16.8 50C21.4 50 24.5 45.2 24.5 39V12.5C24.5 6.8 20.6 3 15.2 3C9.8 3 5.5 6.8 5.5 12.5V35.5C5.5 39.6 8.3 43 12 43C15.7 43 18.5 39.6 18.5 35.5V16"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22.5 12.5V38C22.5 43.2 20.2 47 16.8 47.6"
        stroke="#FFFFFF"
        strokeOpacity="0.45"
        strokeWidth="0.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface RuffleLaceTrimProps {
  direction?: 'bottom' | 'top';
  color?: string;
  strokeColor?: string;
  className?: string;
}

export function RuffleLaceTrim({
  direction = 'bottom',
  color = '#F7F2F4',
  strokeColor = '#C8C1C7',
  className = '',
}: RuffleLaceTrimProps) {
  const patternId = `lace-scallop-${direction}-${color.replace('#', '')}`;
  const flip = direction === 'top' ? 'scale-y-[-1]' : '';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none w-full overflow-hidden leading-none ${flip} ${className}`}
    >
      <svg className="w-full h-3.5 sm:h-4 block" preserveAspectRatio="none">
        <defs>
          <pattern
            id={patternId}
            x="0"
            y="0"
            width="32"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <path d="M0 0H32V3.5C28.5 3.5 26.5 12.5 16 12.5C5.5 12.5 3.5 3.5 0 3.5V0Z" fill={color} />
            <path
              d="M0 3.5C3.5 3.5 5.5 12.5 16 12.5C26.5 12.5 28.5 3.5 32 3.5"
              fill="none"
              stroke={strokeColor}
              strokeWidth="0.8"
            />
            <circle cx="16" cy="7.5" r="1.7" fill="none" stroke={strokeColor} strokeWidth="0.65" />
            <circle cx="16" cy="14.2" r="0.85" fill={strokeColor} fillOpacity="0.75" />
          </pattern>
        </defs>
        <rect width="100%" height="16" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

export function BlingSparkle({ className = 'w-4 h-4 text-[#A69AA5]' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none bling-twinkle ${className}`}
    >
      <path
        d="M18 2C18.8 11 21 13.2 30 14C21 14.8 18.8 17 18 26C17.2 17 15 14.8 6 14C15 13.2 17.2 11 18 2Z"
        fill="currentColor"
      />
      <path
        d="M29 22C29.4 25.5 30.2 26.3 33.5 26.7C30.2 27.1 29.4 27.9 29 31.5C28.6 27.9 27.8 27.1 24.5 26.7C27.8 26.3 28.6 25.5 29 22Z"
        fill="currentColor"
        fillOpacity="0.55"
      />
    </svg>
  );
}

export function LocketHeart({ className = 'w-4 h-4 text-[#725966]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path
        d="M12 20.5C12 20.5 4 14.8 4 8.9C4 6.1 6.1 4 8.6 4C10.1 4 11.4 4.8 12 6C12.6 4.8 13.9 4 15.4 4C17.9 4 20 6.1 20 8.9C20 14.8 12 20.5 12 20.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      <circle cx="12" cy="10.2" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function PearlStrand({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`} aria-hidden="true">
      <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#A69AA5]/75 to-[#A69AA5]" />
      <span className="w-1.5 h-1.5 rounded-full bg-[#F7F2F4] border border-[#A69AA5]" />
      <span className="w-2 h-2 rounded-full bg-[#F7F2F4] border border-[#A69AA5]" />
      <LocketHeart className="w-3.5 h-3.5 text-[#725966]" />
      <span className="w-2 h-2 rounded-full bg-[#F7F2F4] border border-[#A69AA5]" />
      <span className="w-1.5 h-1.5 rounded-full bg-[#F7F2F4] border border-[#A69AA5]" />
      <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-[#A69AA5]/75 to-[#A69AA5]" />
    </div>
  );
}

export function PatisserieCakeMark({ className = 'w-12 h-12 text-[#725966]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" fill="none" aria-hidden="true" className={className}>
      <path d="M16 14L17 17L20 18L17 19L16 22L15 19L12 18L15 17L16 14Z" fill="#A69AA5" fillOpacity="0.75" />
      <path d="M40 16C41 11 45 9 47 10" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <circle cx="40" cy="19.5" r="3.2" fill="#725966" />
      <rect x="27" y="24" width="26" height="14" rx="2" fill="#F7F2F4" stroke="currentColor" strokeWidth="0.95" />
      <path
        d="M27 29C30 33 33 33 35.5 29C38 33 42 33 44.5 29C47 33 50 33 53 29"
        stroke="currentColor"
        strokeWidth="0.8"
      />
      <rect x="20" y="38" width="40" height="18" rx="2" fill="#E9DCE1" stroke="currentColor" strokeWidth="0.95" />
      <path
        d="M20 44C24 48.5 27 48.5 30 44C33 48.5 37 48.5 40 44C43 48.5 47 48.5 50 44C53 48.5 56 48.5 60 44"
        stroke="currentColor"
        strokeWidth="0.8"
      />
      <path d="M14 57H66" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
      <path d="M36 60L32 70H48L44 60" stroke="currentColor" strokeWidth="0.95" fill="#F7F2F4" />
      <path d="M27 70H53" stroke="currentColor" strokeWidth="1.05" strokeLinecap="round" />
    </svg>
  );
}

interface WaxSealProps {
  monogram?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Muted Plum (#725966) antique wax seal for Gloomy Coquette love letters.
 */
export function WaxSeal({ monogram = 'R', size = 'md', className = '' }: WaxSealProps) {
  const sizeClass =
    size === 'sm' ? 'w-9 h-9 text-xs' : size === 'lg' ? 'w-13 h-13 text-base' : 'w-11 h-11 text-sm';

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${sizeClass} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="relative z-10 w-full h-full drop-shadow-[0_3px_8px_rgba(51,40,50,0.24)]"
      >
        <path
          d="M32 3C38.5 2.6 45 5.4 50.2 9.8C55.4 14.2 60.4 20.5 60.8 27.6C61.2 34.8 58.6 42.3 54 48.2C49.4 54.1 42.2 59.8 34.4 60.6C26.6 61.4 18.4 58.2 12.6 52.8C6.8 47.4 3.4 39.6 3.2 31.8C3 24 6.6 15.8 12.2 10.6C17.8 5.4 25.5 3.4 32 3Z"
          fill="#9E5E79"
        />
        <circle cx="32" cy="32" r="22" fill="#844A63" stroke="#FCEAF1" strokeWidth="0.75" strokeOpacity="0.6" />
        <circle cx="32" cy="32" r="18" stroke="#FFFFFF" strokeWidth="0.6" strokeOpacity="0.5" strokeDasharray="2 2" />
      </svg>
      <span className="absolute z-20 font-serif italic font-medium text-[#FFFFFF] tracking-wide">
        {monogram}
      </span>
    </div>
  );
}

/**
 * Antique Rectangular Cameo Silhouette Plate for profiles without portrait art (fits inside SilverRosePortraitFrame).
 */
export function VeiledCameoPlate({ label = 'RÊVE INTERDIT' }: { label?: string }) {
  return (
    <div className="relative w-full h-full bg-gradient-to-b from-[#6B4355] via-[#7E5266] to-[#563343] flex flex-col items-center justify-center p-2.5 overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(252, 229, 239, 0.28) 0%, rgba(86, 51, 67, 0.88) 76%)',
        }}
      />
      <svg
        viewBox="0 0 220 300"
        fill="none"
        className="relative z-10 w-[86%] max-w-[165px] h-auto text-[#F9E7EF]/90"
        aria-hidden="true"
      >
        <rect x="14" y="16" width="192" height="268" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.5" />
        <path
          d="M114 40C106 41 101 47 101 54C101 61 106 67 114 68C109 65 107 60 107 54C107 48 109 43 114 40Z"
          fill="#FCEAF1"
        />
        <ellipse cx="110" cy="154" rx="52" ry="70" fill="#4E2D3C" stroke="#FCEAF1" strokeWidth="0.9" />
        <ellipse cx="110" cy="154" rx="46" ry="64" stroke="#EBCAD8" strokeWidth="0.55" strokeDasharray="2 3" />
        <path
          d="M110 112C99 112 91 121 91 134C91 143 96 150 101 155C86 162 76 178 74 200C86 210 98 215 110 215C122 215 134 210 146 200C144 178 134 162 119 155C124 150 129 143 129 134C129 121 121 112 110 112Z"
          fill="#A86882"
          fillOpacity="0.75"
          stroke="#FCEAF1"
          strokeWidth="0.75"
        />
        <line x1="110" y1="156" x2="110" y2="176" stroke="#FCEAF1" strokeWidth="0.65" />
        <path
          d="M110 186C110 186 104 181.5 104 177.8C104 176 105.4 174.8 107 174.8C108.2 174.8 109.3 175.5 110 176.6C110.7 175.5 111.8 174.8 113 174.8C114.6 174.8 116 176 116 177.8C116 181.5 110 186 110 186Z"
          fill="#F0CBD9"
          stroke="#FCEAF1"
          strokeWidth="0.6"
        />
        <text
          x="110"
          y="256"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="9.5"
          letterSpacing="2.4"
          fontFamily="Cormorant Garamond, serif"
        >
          {label.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}
