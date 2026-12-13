import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChapterOverlays } from './components/ChapterOverlays';
import { TopNav } from './components/TopNav';
import { JALEBI_ITEM, SHOWCASE_SWEETS, WeightGrams } from './data/sweets';
import { mountShopScene, ShopSceneController } from './scene/ShopSceneEngine';
import {
  adjustSweetGrams,
  CartState,
  createInitialCartState,
  formatWeight,
  getHeaderThailaSummary,
  getReceiptSummary,
  removeSweetFromCart,
  setSweetWeight,
} from './utils/cart';
import {
  CHAPTERS,
  ChapterId,
  evaluateChoreography,
  getProgressForTray,
} from './utils/scrollChoreography';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneControllerRef = useRef<ShopSceneController | null>(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [cart, setCart] = useState<CartState>(() => createInitialCartState());
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [recentFeedback, setRecentFeedback] = useState<string | null>(null);
  const [jalebiAddedNotice, setJalebiAddedNotice] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const feedbackTimerRef = useRef<number | null>(null);
  const jalebiTimerRef = useRef<number | null>(null);

  // Mount Three.js scene once in an isolated container outside sibling React overlays
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    let controller: ShopSceneController | null = null;
    try {
      controller = mountShopScene(mountEl);
      sceneControllerRef.current = controller;
    } catch {
      setWebglError(true);
      return;
    }

    const handleResize = () => {
      controller?.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      controller?.dispose();
      sceneControllerRef.current = null;
    };
  }, []);

  // Sync window vertical scroll (0..1) cleanly to 3D engine and throttled React chapter state
  useEffect(() => {
    let rafPending = false;

    const readScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      sceneControllerRef.current?.setTargetProgress(progress);

      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(() => {
          rafPending = false;
          setScrollProgress(progress);
        });
      }
    };

    readScroll();
    window.addEventListener('scroll', readScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', readScroll);
    };
  }, []);

  // Sync order confirmation state to Lalaji's celebratory animation
  useEffect(() => {
    sceneControllerRef.current?.setOrderConfirmed(orderConfirmed);
  }, [orderConfirmed]);

  // Cleanup timers
  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (jalebiTimerRef.current) window.clearTimeout(jalebiTimerRef.current);
    };
  }, []);

  const scrollToNormalizedProgress = useCallback((targetProgress: number) => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const targetTop = Math.round(Math.max(0, Math.min(1, targetProgress)) * maxScroll);
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  }, []);

  const handleJumpToChapter = useCallback(
    (chapterId: ChapterId) => {
      const chapter = CHAPTERS.find((c) => c.id === chapterId);
      if (!chapter) return;
      scrollToNormalizedProgress(chapter.anchorProgress);
    },
    [scrollToNormalizedProgress],
  );

  const handleSelectTray = useCallback(
    (trayIndex: number) => {
      scrollToNormalizedProgress(getProgressForTray(trayIndex));
    },
    [scrollToNormalizedProgress],
  );

  const handleSelectWeight = useCallback((sweetId: string, grams: WeightGrams) => {
    setCart((prev) => setSweetWeight(prev, sweetId, grams, false));
    setOrderConfirmed(false);

    const sweet = SHOWCASE_SWEETS.find((s) => s.id === sweetId);
    if (sweet) {
      setRecentFeedback(`Added ${sweet.name} (${formatWeight(grams)}) to Thaila`);
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = window.setTimeout(() => setRecentFeedback(null), 2600);
    }
  }, []);

  const handleQuickAddJalebi = useCallback(() => {
    setCart((prev) => setSweetWeight(prev, JALEBI_ITEM.id, 250, true));
    setOrderConfirmed(false);
    setJalebiAddedNotice(true);
    if (jalebiTimerRef.current) window.clearTimeout(jalebiTimerRef.current);
    jalebiTimerRef.current = window.setTimeout(() => setJalebiAddedNotice(false), 2400);
  }, []);

  const handleAdjustGrams = useCallback((sweetId: string, deltaGrams: number) => {
    setCart((prev) => adjustSweetGrams(prev, sweetId, deltaGrams));
    setOrderConfirmed(false);
  }, []);

  const handleRemoveItem = useCallback((sweetId: string) => {
    setCart((prev) => removeSweetFromCart(prev, sweetId));
    setOrderConfirmed(false);
  }, []);

  const handleConfirmOrder = useCallback(() => {
    setOrderConfirmed(true);
  }, []);

  const choreo = useMemo(
    () => evaluateChoreography(scrollProgress, orderConfirmed),
    [scrollProgress, orderConfirmed],
  );

  const headerThaila = useMemo(() => getHeaderThailaSummary(cart), [cart]);
  const receipt = useMemo(() => getReceiptSummary(cart), [cart]);

  const activeSweet = SHOWCASE_SWEETS[choreo.activeTrayIndex] ?? SHOWCASE_SWEETS[0];
  const selectedGramsForActive =
    cart.entries.find((e) => e.sweetId === activeSweet.id)?.grams ?? 0;

  return (
    <main
      className="relative w-full bg-[#081510]"
      data-chapter={choreo.chapterId}
      data-tray={choreo.activeTrayIndex}
      data-progress={choreo.progress.toFixed(3)}
    >
      {/* Fixed Full-Bleed 100vw x 100vh 3D Viewport */}
      <div
        ref={canvasMountRef}
        data-testid="shop-3d-viewport"
        className="fixed inset-0 z-0 h-screen w-screen overflow-hidden"
        aria-label="Interactive 3D SWEET SHOP storefront and interior"
      />

      {/* Graceful fallback if WebGL is unavailable */}
      {webglError && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-gradient-to-br from-[#0B3B2B] via-[#134E3A] to-[#081510] p-8 text-center">
          <div className="max-w-md rounded-2xl border border-[#E5A93C]/40 bg-[#0B3B2B]/90 p-6">
            <p className="font-display text-2xl font-bold text-[#F4B41A]">SWEET SHOP</p>
            <p className="mt-2 text-sm text-[#FAF6EE]/85">
              Interactive 3D view requires WebGL. You can still browse our fresh mithai menu,
              customize your Thaila bill, and view directions below.
            </p>
          </div>
        </div>
      )}

      {/* Persistent Glassmorphic-Styled Pill Top Navigation */}
      <TopNav
        itemCount={headerThaila.itemCount}
        formattedTotal={headerThaila.formattedTotal}
        onBrandClick={() => handleJumpToChapter(1)}
        onThailaClick={() => handleJumpToChapter(5)}
      />

      {/* Floating Editorial Chapter Overlays */}
      <ChapterOverlays
        chapterId={choreo.chapterId}
        isHeritageBeat={choreo.isHeritageBeat}
        activeTrayIndex={choreo.activeTrayIndex}
        selectedGramsForActive={selectedGramsForActive}
        recentFeedback={recentFeedback}
        jalebiAddedNotice={jalebiAddedNotice}
        receiptLines={receipt.lines}
        isSampleOrder={receipt.isSampleOrder}
        subtotal={receipt.subtotal}
        total={receipt.total}
        orderConfirmed={orderConfirmed}
        onJumpToChapter={handleJumpToChapter}
        onSelectTray={handleSelectTray}
        onSelectWeight={handleSelectWeight}
        onQuickAddJalebi={handleQuickAddJalebi}
        onAdjustGrams={handleAdjustGrams}
        onRemoveItem={handleRemoveItem}
        onConfirmOrder={handleConfirmOrder}
      />

      {/* Native Vertical Scroll Runway Driving All 6 Chapters (0% -> 100%) */}
      <div className="relative z-0 h-[760vh] w-full pointer-events-none" aria-hidden="true" />
    </main>
  );
}
