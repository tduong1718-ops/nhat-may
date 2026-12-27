import React from 'react';
import type { SalonPage } from '../App';
import { SITE_ASSETS } from '../data/salonData';
import {
  PatisserieCakeMark,
  RuffleLaceTrim,
  SatinBowBadge,
} from './Ornaments';

interface FooterProps {
  activePage: SalonPage;
  onNavigate: (page: SalonPage) => void;
  onReplayOpening: () => void;
  siteVisits?: number | null;
}

export function Footer({ activePage, onNavigate, onReplayOpening, siteVisits }: FooterProps) {
  return (
    <footer className="relative bg-gradient-to-b from-[#6B4154] to-[#563343] text-[#F9EBF1] overflow-hidden">
      <RuffleLaceTrim color="#F2E2E8" strokeColor="#D8B4C3" />

      {/* Soft rose ribbon garland drifting softly */}
      <img
        src={SITE_ASSETS.ribbonGarland}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute -bottom-10 -right-10 w-[340px] sm:w-[460px] opacity-28 saturate-[0.65] select-none"
      />
      <img
        src={SITE_ASSETS.ribbonGarland}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute -top-10 -left-14 w-[280px] sm:w-[380px] opacity-20 saturate-[0.65] rotate-180 select-none"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6 pt-12 pb-24 sm:py-16 lg:pb-24 flex flex-col items-center text-center">
        <SatinBowBadge size="sm" className="mb-3 opacity-95" />

        <p className="font-serif text-2xl sm:text-3xl tracking-[0.2em] text-[#FFFFFF]">
          RÊVE INTERDIT
        </p>
        <p className="mt-1.5 font-serif italic text-sm sm:text-base text-[#F5D6E3] max-w-md">
          formerly Nhật Chiếu Mây Trôi
        </p>

        <div className="my-6 flex items-center justify-center gap-3 w-44" aria-hidden="true">
          <span className="h-[1px] flex-1 bg-[#F5D6E3]/45" />
          <span className="text-xs text-[#F5D6E3]">·</span>
          <span className="h-[1px] flex-1 bg-[#F5D6E3]/45" />
        </div>

        <nav
          aria-label="Liên kết cuối trang"
          className="flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-8 gap-y-2 text-[11px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.22em] text-[#F5D6E3]"
        >
          <button
            type="button"
            onClick={() => onNavigate('residence')}
            className={`min-h-[40px] px-1 transition-colors cursor-pointer ${
              activePage === 'residence' ? 'text-[#FFFFFF] font-semibold underline underline-offset-4' : 'hover:text-[#FFFFFF]'
            }`}
          >
            The Residence
          </button>
          <button
            type="button"
            onClick={() => onNavigate('muses')}
            className={`min-h-[40px] px-1 transition-colors cursor-pointer ${
              activePage === 'muses' ? 'text-[#FFFFFF] font-semibold underline underline-offset-4' : 'hover:text-[#FFFFFF]'
            }`}
          >
            The Muses
          </button>
          <button
            type="button"
            onClick={() => onNavigate('confessions')}
            className={`min-h-[40px] px-1 transition-colors cursor-pointer ${
              activePage === 'confessions' ? 'text-[#FFFFFF] font-semibold underline underline-offset-4' : 'hover:text-[#FFFFFF]'
            }`}
          >
            Secret Letters
          </button>
          <button
            type="button"
            onClick={onReplayOpening}
            className="min-h-[40px] px-1 text-[#FFF4F8] underline underline-offset-4 decoration-[#F5D6E3]/70 hover:decoration-[#FFFFFF] transition-colors cursor-pointer"
          >
            Trang Mở Đầu
          </button>
        </nav>

        <div className="mt-7 flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-[11.5px] sm:text-xs text-[#F0CEDA]">
          <PatisserieCakeMark className="w-7 h-7 text-[#F9EBF1]/85 shrink-0" />
          <span>Nhật Chiếu Mây Trôi · Khoảng trời nhỏ của Nhật và Mây</span>
        </div>
        {typeof siteVisits === 'number' && siteVisits > 0 && (
          <p className="mt-2 text-[11px] tracking-[0.16em] text-[#E6BFD0] tabular-nums">
            ✦ {siteVisits.toLocaleString('vi-VN')} lượt ghé thăm
          </p>
        )}
      </div>
    </footer>
  );
}
