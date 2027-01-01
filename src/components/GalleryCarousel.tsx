import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Pause,
  Play,
  X,
} from 'lucide-react';
import type { GalleryItem } from '../types';
import { Reveal } from './Reveal';

interface GalleryCarouselProps {
  headline: string;
  intro: string;
  items: GalleryItem[];
}

export function GalleryCarousel({ headline, intro, items }: GalleryCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const touchStartX = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);

  const count = items.length;

  useEffect(() => {
    if (activeIndex >= count && count > 0) {
      setActiveIndex(0);
    }
  }, [count, activeIndex]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  // Automatic slideshow (pauses when user pauses, opens lightbox, or prefers reduced motion)
  useEffect(() => {
    if (!isAutoPlaying || lightboxOpen || count <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(goNext, 6500);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, lightboxOpen, count, goNext]);

  // Keyboard navigation when lightbox is open or gallery is focused
  useEffect(() => {
    if (!lightboxOpen) return;
    lightboxCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxOpen, goPrev, goNext]);

  const handleTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 48) {
      if (delta < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  const handleSectionKeyDown = (e: React.KeyboardEvent) => {
    if (lightboxOpen) return;
    if (e.key === 'ArrowLeft') goPrev();
    else if (e.key === 'ArrowRight') goNext();
    else if (e.key === ' ') {
      const target = e.target as HTMLElement;
      if (target.tagName !== 'BUTTON') {
        e.preventDefault();
        setIsAutoPlaying((prev) => !prev);
      }
    }
  };

  const current = items[activeIndex];

  return (
    <section
      id="gallery"
      ref={sectionRef}
      tabIndex={-1}
      onKeyDown={handleSectionKeyDown}
      className="section-pad relative bg-[#0F0F0D] text-[#FAF8F4] outline-none"
    >
      <div className="page-shell">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 border-b border-white/15 pb-8 sm:pb-10 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#E0B34C]">
                Visual Archive
              </p>
              <h2 className="display-section mt-4 font-medium text-white">
                {headline}
              </h2>
              <p className="lead-copy mt-4 max-w-2xl text-[#E4DCCB]/85">
                {intro}
              </p>
            </div>

            {count > 1 && (
              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsAutoPlaying((prev) => !prev)}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/25 px-4 text-xs font-medium tracking-[0.1em] uppercase text-[#FAF8F4] transition-colors hover:border-[#E0B34C] hover:text-[#E0B34C]"
                  aria-label={isAutoPlaying ? 'Pause slideshow' : 'Play slideshow'}
                >
                  {isAutoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isAutoPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photograph"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-[#FAF8F4] transition-colors hover:border-[#E0B34C] hover:text-[#E0B34C]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photograph"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-[#FAF8F4] transition-colors hover:border-[#E0B34C] hover:text-[#E0B34C]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </Reveal>

        {count === 0 ? (
          <div className="mt-14 border border-white/15 bg-[#181714] px-8 py-20 text-center">
            <p className="font-editorial text-2xl text-[#E4DCCB]">
              Campaign photographs will appear here as they are published.
            </p>
          </div>
        ) : (
          <div className="mt-12">
            {/* Main Horizontal Sliding Track */}
            <div
              className="relative overflow-hidden bg-[#171612]"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div
                className="flex transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
              >
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="landscape-slide-frame relative aspect-[4/3] w-full shrink-0 sm:aspect-[16/10] lg:aspect-[16/9] 2xl:aspect-[21/9]"
                    aria-hidden={idx !== activeIndex}
                  >
                    {!failedUrls.has(item.url) ? (
                      <img
                        src={item.url}
                        alt={item.alt || item.title}
                        referrerPolicy="no-referrer"
                        loading={idx === 0 ? 'eager' : 'lazy'}
                        onError={() =>
                          setFailedUrls((prev) => {
                            const next = new Set(prev);
                            next.add(item.url);
                            return next;
                          })
                        }
                        className="h-full w-full object-cover"
                        style={{
                          objectPosition: `${item.focalX ?? 50}% ${item.focalY ?? 50}%`,
                          transform:
                            item.zoom && item.zoom > 100
                              ? `scale(${item.zoom / 100})`
                              : undefined,
                          transformOrigin: `${item.focalX ?? 50}% ${item.focalY ?? 50}%`,
                        }}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#1D1B17] text-[#E4DCCB]/70">
                        <span className="font-editorial text-2xl">{item.title}</span>
                      </div>
                    )}

                    {/* Subtle lower contrast gradient for caption legibility */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0F0D]/85 via-[#0F0F0D]/15 to-transparent"
                    />
                  </div>
                ))}
              </div>

              {/* Fullscreen button */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="View photograph full screen"
                className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#0F0F0D]/55 text-white backdrop-blur-sm transition-colors hover:border-[#E0B34C] hover:text-[#E0B34C] sm:right-6 sm:top-6"
              >
                <Expand className="h-4 w-4" />
              </button>

              {/* Floating slide arrows for quick desktop browsing */}
              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous slide"
                    className="absolute left-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#0F0F0D]/45 text-white backdrop-blur-sm transition-colors hover:border-[#E0B34C] hover:text-[#E0B34C] sm:inline-flex"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next slide"
                    className="absolute right-3 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#0F0F0D]/45 text-white backdrop-blur-sm transition-colors hover:border-[#E0B34C] hover:text-[#E0B34C] sm:inline-flex"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Active Caption & Pagination Row */}
            <div className="mt-6 flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-start">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3 text-xs tracking-[0.14em] uppercase text-[#E0B34C] tabular-nums">
                  <span>
                    {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
                  </span>
                </div>
                {current && (
                  <>
                    <h3 className="mt-2 font-editorial text-2xl font-medium text-white sm:text-3xl">
                      {current.title}
                    </h3>
                    {current.caption && (
                      <p className="mt-2 text-sm leading-relaxed text-[#E4DCCB]/80 sm:text-base">
                        {current.caption}
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Pagination indicators */}
              {count > 1 && (
                <div
                  className="flex flex-wrap items-center gap-2 pt-2"
                  role="tablist"
                  aria-label="Gallery slides"
                >
                  {items.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIndex}
                      aria-label={`View slide ${idx + 1}: ${item.title}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        idx === activeIndex
                          ? 'w-8 bg-[#C8921A]'
                          : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Filmstrip Thumbnails */}
            {count > 1 && (
              <div className="mt-6 flex gap-3 overflow-x-auto pb-2">
                {items.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Select ${item.title}`}
                    className={`group relative h-16 w-24 shrink-0 overflow-hidden border transition-all sm:h-20 sm:w-32 lg:h-22 lg:w-36 2xl:h-26 2xl:w-44 ${
                      idx === activeIndex
                        ? 'border-[#C8921A] opacity-100'
                        : 'border-white/15 opacity-55 hover:opacity-90'
                    }`}
                  >
                    <img
                      src={item.url}
                      alt={item.alt || item.title}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      style={{
                        objectPosition: `${item.focalX ?? 50}% ${item.focalY ?? 50}%`,
                        transform:
                          item.zoom && item.zoom > 100
                            ? `scale(${item.zoom / 100})`
                            : undefined,
                        transformOrigin: `${item.focalX ?? 50}% ${item.focalY ?? 50}%`,
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full-Screen Lightbox Viewer */}
      {lightboxOpen && current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Full-screen view: ${current.title}`}
          className="safe-lightbox fixed inset-0 z-50 flex flex-col bg-[#080807]/96 text-white backdrop-blur-md"
        >
          <div className="flex items-center justify-between pb-4">
            <span className="text-xs tracking-[0.16em] uppercase text-[#E0B34C] tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
            <button
              ref={lightboxCloseRef}
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full-screen viewer"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-[#E0B34C] hover:text-[#E0B34C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B34C]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center">
            {count > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photograph"
                className="absolute left-2 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-[#0F0F0D]/70 text-white transition-colors hover:border-[#E0B34C] hover:text-[#E0B34C] sm:left-4"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            {!failedUrls.has(current.url) ? (
              <img
                src={current.url}
                alt={current.alt || current.title}
                referrerPolicy="no-referrer"
                onError={() =>
                  setFailedUrls((prev) => {
                    const next = new Set(prev);
                    next.add(current.url);
                    return next;
                  })
                }
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <div className="flex h-64 w-full max-w-lg items-center justify-center border border-white/15 bg-[#181714] px-6 text-center text-[#E4DCCB]/80">
                <span className="font-editorial text-2xl">{current.title}</span>
              </div>
            )}

            {count > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photograph"
                className="absolute right-2 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-[#0F0F0D]/70 text-white transition-colors hover:border-[#E0B34C] hover:text-[#E0B34C] sm:right-4"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </div>

          <div className="mx-auto mt-4 max-w-2xl text-center">
            <h3 className="font-editorial text-2xl text-white">{current.title}</h3>
            {current.caption && (
              <p className="mt-1 text-sm text-[#E4DCCB]/80">{current.caption}</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
