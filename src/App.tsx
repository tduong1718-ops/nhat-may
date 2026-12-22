/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { OpeningScreen } from './components/OpeningScreen';
import { Navbar } from './components/Navbar';
import { HomeResidence } from './components/HomeResidence';
import { MusesArchive } from './components/MusesArchive';
import { ConfessionsSalon } from './components/ConfessionsSalon';
import { Footer } from './components/Footer';
import { MusicPlayer } from './components/MusicPlayer';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  recordSiteVisitOncePerSession,
  subscribeMuseViews,
  subscribeSiteVisits,
} from './lib/salonStore';
import {
  BlingSparkle,
  BotanicalCollageOverlay,
  CalligraphyOverlay,
  PinkLinenSwatch,
  PressedFlowerSprig,
} from './components/Ornaments';

export type SalonPage = 'residence' | 'muses' | 'confessions';

function parseHashToPage(hash: string): SalonPage {
  const clean = hash.replace(/^#/, '').toLowerCase();
  if (clean === 'muses') return 'muses';
  if (clean === 'confessions') return 'confessions';
  return 'residence';
}

export default function App() {
  const [hasEntered, setHasEntered] = useState<boolean>(false);

  const [activePage, setActivePage] = useState<SalonPage>(() =>
    parseHashToPage(window.location.hash)
  );
  const [isComposeOpen, setIsComposeOpen] = useState<boolean>(false);
  const [siteVisits, setSiteVisits] = useState<number | null>(null);
  const [viewCounts, setViewCounts] = useState<Record<string, number>>({});
  const [initialMuseId, setInitialMuseId] = useState<string | null>(null);
  const [unlockedMuseIds, setUnlockedMuseIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    void recordSiteVisitOncePerSession().catch(() => {
      // Handled inside helper; keep UI responsive
    });
    const unsubVisits = subscribeSiteVisits((visits) => {
      setSiteVisits(visits);
    });
    const unsubViews = subscribeMuseViews((counts) => {
      setViewCounts(counts);
    });
    return () => {
      unsubVisits();
      unsubViews();
    };
  }, []);

  const handleOpenMuse = (museId: string) => {
    setInitialMuseId(museId);
    handleNavigate('muses');
  };

  const handleOptimisticMuseView = (museId: string) => {
    setViewCounts((prev) => ({
      ...prev,
      [museId]: (prev[museId] ?? 0) + 1,
    }));
  };

  const handleUnlockMuse = (museId: string) => {
    setUnlockedMuseIds((prev) => ({ ...prev, [museId]: true }));
  };

  const handleEnterDream = () => {
    setHasEntered(true);
    setActivePage('residence');
    window.history.replaceState(null, '', '#residence');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleReplayOpening = () => {
    setIsComposeOpen(false);
    setHasEntered(false);
  };

  const handleNavigate = (page: SalonPage) => {
    setActivePage(page);
    if (window.location.hash !== `#${page}`) {
      window.history.pushState(null, '', `#${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parseHashToPage(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <ErrorBoundary>
    <div className="min-h-screen dollhouse-wallpaper text-[#3F2732] relative">
      {/* Subtle misty old-paper 35mm grain */}
      <div className="editorial-grain" aria-hidden="true" />

      <AnimatePresence>
        {!hasEntered ? (
          <OpeningScreen key="opening" onEnter={handleEnterDream} />
        ) : (
          <motion.div
            key="residence-app"
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
            transition={{ duration: 0.92, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex min-h-screen flex-col"
          >
            {/* Asymmetric Bullet-Journal Background Layer (GPU-promoted + eager WebP artifacts) */}
            <div
              className="pointer-events-none fixed inset-0 overflow-hidden z-0 dollhouse-wallpaper [transform:translateZ(0)]"
              aria-hidden="true"
            >
              {/* Faint vertical journal margin rule line on wide screens */}
              <div className="hidden xl:block absolute top-0 bottom-0 left-[4.5%] w-px bg-[#D9A7BA]/42" />

              {/* Artifact 1: Pink linen gauze swatch — top-left corner & bottom-right edge */}
              <PinkLinenSwatch
                priority
                className="absolute -top-8 -left-16 sm:-top-10 sm:-left-14 w-56 h-56 sm:w-80 sm:h-80 opacity-[0.46] sm:opacity-[0.52] -rotate-[8deg]"
              />
              <PinkLinenSwatch
                priority
                className="absolute -bottom-16 -right-16 sm:-bottom-14 sm:-right-12 w-60 h-60 sm:w-96 sm:h-96 opacity-[0.42] sm:opacity-[0.48] rotate-[14deg]"
              />

              {/* Artifact 2: Vintage rosy calligraphy script — upper-right & lower-left */}
              <CalligraphyOverlay
                priority
                className="absolute top-[16%] -right-14 sm:top-[14%] sm:-right-6 w-64 h-64 sm:w-[22rem] sm:h-[22rem] opacity-[0.75] sm:opacity-[0.82] rotate-[6deg]"
              />
              <CalligraphyOverlay
                className="hidden md:block absolute bottom-[8%] -left-8 w-[19rem] h-[19rem] opacity-[0.65] -rotate-[5deg]"
              />

              {/* Artifact 3: Botanical floral & scrollwork collage — mid-left & lower-right */}
              <BotanicalCollageOverlay
                priority
                className="absolute top-[42%] -left-16 sm:top-[36%] sm:-left-8 w-56 h-56 sm:w-[20rem] sm:h-[20rem] opacity-[0.58] sm:opacity-[0.68] -rotate-[10deg]"
              />
              <BotanicalCollageOverlay
                className="hidden sm:block absolute bottom-[22%] right-[1%] lg:right-[2%] w-52 h-52 lg:w-64 lg:h-64 opacity-[0.46] rotate-[8deg]"
              />

              {/* Delicate pressed flower & tiny sparkles with gentle ambient float */}
              <div className="hidden xl:block absolute bottom-24 left-[2.5%] animate-drift-slow">
                <PressedFlowerSprig
                  variant="lavender"
                  className="w-16 h-24 opacity-[0.3] -rotate-[16deg]"
                />
              </div>
              <div className="hidden md:block absolute top-[24%] right-[8%] animate-float-soft">
                <BlingSparkle className="w-4 h-4 text-[#B97B95]/55" />
              </div>
              <div className="hidden lg:block absolute top-[62%] left-[6%] animate-float-soft [animation-delay:2s]">
                <BlingSparkle className="w-3.5 h-3.5 text-[#C389A2]/50" />
              </div>
            </div>

            <Navbar
              activePage={activePage}
              onNavigate={handleNavigate}
            />

            <main className="flex-1 relative">
              <AnimatePresence mode="wait">
                {activePage === 'residence' && (
                  <motion.div
                    key="page-residence"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <HomeResidence
                      onNavigate={handleNavigate}
                      viewCounts={viewCounts}
                      onOpenMuse={handleOpenMuse}
                    />
                  </motion.div>
                )}

                {activePage === 'muses' && (
                  <motion.div
                    key="page-muses"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <MusesArchive
                      onNavigate={handleNavigate}
                      viewCounts={viewCounts}
                      onOptimisticViewIncrement={handleOptimisticMuseView}
                      initialMuseId={initialMuseId}
                      onConsumeInitialMuse={() => setInitialMuseId(null)}
                      unlockedMuseIds={unlockedMuseIds}
                      onUnlockMuse={handleUnlockMuse}
                    />
                  </motion.div>
                )}

                {activePage === 'confessions' && (
                  <motion.div
                    key="page-confessions"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <ConfessionsSalon
                      isComposeOpen={isComposeOpen}
                      onOpenCompose={() => setIsComposeOpen(true)}
                      onCloseCompose={() => setIsComposeOpen(false)}
                      onNavigate={handleNavigate}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            <Footer
              activePage={activePage}
              onNavigate={handleNavigate}
              onReplayOpening={handleReplayOpening}
              siteVisits={siteVisits}
            />

            <MusicPlayer />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </ErrorBoundary>
  );
}
