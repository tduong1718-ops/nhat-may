import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import type { SalonPage } from '../App';
import {
  BlingSparkle,
  LocketHeart,
  PinkFloralLaceEdge,
  RuffleLaceTrim,
  SatinBowBadge,
  WaxSeal,
} from './Ornaments';

interface NavbarProps {
  activePage: SalonPage;
  onNavigate: (page: SalonPage) => void;
}

const NAV_ITEMS: { id: SalonPage; label: string }[] = [
  { id: 'residence', label: 'The Residence' },
  { id: 'muses', label: 'The Muses' },
  { id: 'confessions', label: 'Secret Letters' },
];

export function Navbar({ activePage, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (id: SalonPage) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-30">
      {/* Soft rose-plum velvet top trim */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#C88EA6] via-[#7A4A60] to-[#C88EA6]" aria-hidden="true" />

      <div className="relative bg-[#FFF9FB]/[0.97] md:backdrop-blur-xs border-b border-[#D8B4C3] shadow-[0_6px_22px_rgba(110,60,82,0.08)]">
        {/* Subtle horizontal lace whispers at far edges on wide screens */}
        <PinkFloralLaceEdge className="pointer-events-none hidden xl:block absolute top-0 bottom-0 left-1 w-3 opacity-32" />
        <PinkFloralLaceEdge className="pointer-events-none hidden xl:block absolute top-0 bottom-0 right-1 w-3 opacity-32 scale-x-[-1]" />

        <div className="relative z-10 mx-auto flex h-[60px] sm:h-[68px] max-w-6xl items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left Zone: Wordmark with delicate Locket & Sparkle */}
          <a
            href="#residence"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('residence');
            }}
            className="group inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9B5B77]"
          >
            <LocketHeart className="w-4 h-4 text-[#9B5B77] transition-transform duration-200 group-hover:scale-110" />
            <div className="flex flex-col leading-none">
              <span className="font-serif text-[1.08rem] sm:text-[1.22rem] lg:text-[1.3rem] font-medium tracking-[0.2em] sm:tracking-[0.22em] text-[#452836] group-hover:text-[#8B4D68] transition-colors">
                RÊVE INTERDIT
              </span>
              <span className="hidden sm:block mt-0.5 text-[9px] uppercase tracking-[0.28em] text-[#8B576D]">
                Nhật &amp; Mây · 18+
              </span>
            </div>
            <SatinBowBadge size="xs" className="hidden lg:block w-8 -ml-0.5 opacity-95" />
          </a>

          {/* Center Zone: Framed Page Navigation */}
          <nav
            aria-label="Điều hướng các trang"
            className="hidden md:flex items-center gap-1 lg:gap-2 rounded-full border border-[#DFC0CD] bg-[#FAEDF2]/90 px-3.5 lg:px-5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
          >
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activePage === item.id;
              return (
                <React.Fragment key={item.id}>
                  {idx > 0 && (
                    <BlingSparkle className="w-3 h-3 text-[#C28AA1] opacity-85 mx-0.5 lg:mx-1" />
                  )}
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.id);
                    }}
                    className={`relative px-2 lg:px-2.5 py-1 text-[11px] lg:text-[11.5px] uppercase tracking-[0.16em] lg:tracking-[0.2em] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9B5B77] ${
                      isActive
                        ? 'text-[#452836] font-semibold'
                        : 'text-[#7A4D61] hover:text-[#452836]'
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute left-2 right-2 -bottom-0.5 h-[1.5px] bg-[#9B5B77] transition-transform duration-200 origin-center ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </a>
                </React.Fragment>
              );
            })}
          </nav>

          {/* Right Zone: Vintage Wax Seal & Signature Badge (desktop) / Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              className="hidden lg:flex items-center gap-2.5 border-l border-dashed border-[#DFC0CD] pl-4"
              aria-hidden="true"
            >
              <div className="text-right leading-tight">
                <span className="block font-[family-name:var(--font-script)] text-[15px] font-semibold text-[#5E3749]">
                  ☀️ &amp; ☁️
                </span>
                <span className="block text-[9px] uppercase tracking-[0.22em] text-[#8B576D]">
                  Diary Salon
                </span>
              </div>
              <WaxSeal monogram="R" size="sm" />
            </div>

            <div className="hidden md:flex lg:hidden items-center" aria-hidden="true">
              <WaxSeal monogram="R" size="sm" />
            </div>

            <button
              type="button"
              aria-label={mobileOpen ? 'Đóng danh mục' : 'Mở danh mục'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#CFA6B7] bg-[#FFFFFF] text-[#5E3749] hover:border-[#9B5B77] active:scale-95 transition-all cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Smooth Mobile Dropdown Navigation */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden border-t border-[#E6C9D5] bg-[#FFF8FB] px-5 py-3 shadow-[0_12px_28px_rgba(110,60,82,0.1)]"
            >
              <nav aria-label="Điều hướng di động" className="flex flex-col">
                {NAV_ITEMS.map((item, idx) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    aria-current={activePage === item.id ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.id);
                    }}
                    className={`flex min-h-[48px] items-center justify-between py-3 text-xs uppercase tracking-[0.22em] transition-colors ${
                      idx < NAV_ITEMS.length - 1 ? 'border-b border-dashed border-[#E6C9D5]' : ''
                    } ${
                      activePage === item.id
                        ? 'text-[#452836] font-semibold'
                        : 'text-[#7A4D61]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {activePage === item.id && <LocketHeart className="w-3.5 h-3.5 text-[#9B5B77]" />}
                  </a>
                ))}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Delicate lace scallop trim beneath navbar */}
      <RuffleLaceTrim color="#FFF9FB" strokeColor="#D8B4C3" className="opacity-95" />
    </header>
  );
}
