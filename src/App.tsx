/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DownloadHub } from './components/DownloadHub';
import { DuoShowcase } from './components/DuoShowcase';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { LightboxModal } from './components/LightboxModal';
import { Navbar } from './components/Navbar';
import { PokharaReelSection } from './components/PokharaReelSection';
import { DesignStudio, type DesignStudioHandle } from './components/studio/DesignStudio';
import { MEDIA_ASSETS, type MediaAsset } from './data/assets';
import { createInitialHistory, type StudioDocument } from './utils/studioEngine';

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [lightboxAsset, setLightboxAsset] = useState<MediaAsset | null>(null);
  const [studioDoc, setStudioDoc] = useState<StudioDocument>(
    () => createInitialHistory('pokhara-sunrise-tpl').present,
  );
  const studioRef = useRef<DesignStudioHandle | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleEditInStudio = (asset: MediaAsset) => {
    studioRef.current?.addAssetToCanvas(asset);
    scrollToSection('studio');
  };

  const handleLoadTemplate = (templateId: string) => {
    studioRef.current?.loadTemplate(templateId);
    scrollToSection('studio');
  };

  const stepLightbox = (delta: number) => {
    if (!lightboxAsset) return;
    const idx = MEDIA_ASSETS.findIndex((a) => a.id === lightboxAsset.id);
    const nextIdx = (idx + delta + MEDIA_ASSETS.length) % MEDIA_ASSETS.length;
    setLightboxAsset(MEDIA_ASSETS[nextIdx]);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
      <Navbar onOpenStudio={() => scrollToSection('studio')} />

      <main>
        <HeroSection
          onOpenStudio={() => scrollToSection('studio')}
          onJumpDownload={() => scrollToSection('download')}
        />

        {/* Editorial Marquee Divider */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] py-3.5 text-xs font-medium tracking-[0.22em] text-[var(--text-muted)] uppercase"
        >
          <div className="animate-marquee">
            <span className="px-6">Alex Shreesh</span>
            <span className="text-[var(--accent)]">·</span>
            <span className="px-6">Annu Tamang</span>
            <span className="text-[var(--accent)]">·</span>
            <span className="px-6">Pokhara, Nepal</span>
            <span className="text-[var(--accent)]">·</span>
            <span className="px-6">Motion Archive</span>
            <span className="text-[var(--accent)]">·</span>
            <span className="px-6">AI Design Studio</span>
            <span className="text-[var(--accent)]">·</span>
            <span className="px-6">Alex Shreesh</span>
            <span className="text-[var(--accent)]">·</span>
            <span className="px-6">Annu Tamang</span>
            <span className="text-[var(--accent)]">·</span>
            <span className="px-6">Pokhara, Nepal</span>
            <span className="text-[var(--accent)]">·</span>
            <span className="px-6">Motion Archive</span>
            <span className="text-[var(--accent)]">·</span>
            <span className="px-6">AI Design Studio</span>
            <span className="text-[var(--accent)]">·</span>
          </div>
        </div>

        <PokharaReelSection />

        <GallerySection
          onSelectAsset={setLightboxAsset}
          onEditInStudio={handleEditInStudio}
        />

        <DuoShowcase onLoadTemplate={handleLoadTemplate} />

        <DesignStudio ref={studioRef} onDocChange={setStudioDoc} />

        <DownloadHub
          studioDoc={studioDoc}
          onExportPosterPng={async () => (await studioRef.current?.exportPosterPng()) ?? null}
        />
      </main>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-10">
        <div className="mx-auto flex max-w-[1380px] flex-col items-center justify-between gap-4 px-5 sm:flex-row sm:px-8">
          <div className="text-center sm:text-left">
            <p className="font-display text-sm font-bold text-[var(--text-primary)]">
              Alex Shreesh &amp; Annu Tamang
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Photography, logos, motion archive &amp; design studio
            </p>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
          >
            {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            {darkMode ? 'Light Theme' : 'Dark Theme'}
          </button>
        </div>
      </footer>

      <LightboxModal
        asset={lightboxAsset}
        onClose={() => setLightboxAsset(null)}
        onPrev={() => stepLightbox(-1)}
        onNext={() => stepLightbox(1)}
        onEditInStudio={handleEditInStudio}
      />
    </div>
  );
}
