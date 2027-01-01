import { useRef, useState, type ReactNode } from 'react';
import type { MediaSlot } from '../types';
import { useSectionParallax } from '../hooks/useParallax';

interface ParallaxBackdropProps {
  slot: MediaSlot;
  id?: string;
  className?: string;
  speed?: number;
  maxOffset?: number;
  foregroundDepth?: number;
  slowZoom?: boolean;
  overlayClassName?: string;
  imageClassName?: string;
  children: ReactNode;
}

export function ParallaxBackdrop({
  slot,
  id,
  className = '',
  speed = 0.26,
  maxOffset = 92,
  foregroundDepth = -0.06,
  slowZoom = false,
  overlayClassName = 'bg-gradient-to-b from-[#0F0F0D]/75 via-[#0F0F0D]/60 to-[#0F0F0D]/85',
  imageClassName = '',
  children,
}: ParallaxBackdropProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgOffset = useSectionParallax(sectionRef, speed, maxOffset);
  const fgOffset = useSectionParallax(sectionRef, foregroundDepth, 26);
  const [failed, setFailed] = useState(false);

  const scale = Math.max(1.08, (slot.zoom || 100) / 100);

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`relative overflow-hidden bg-[#0F0F0D] ${className}`}
    >
      {/* Deeper Parallax Background Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-y-28 inset-x-0 overflow-hidden"
        style={{
          transform: `translate3d(0, ${bgOffset}px, 0)`,
          willChange: 'transform',
        }}
      >
        {!failed && slot.url ? (
          <img
            src={slot.url}
            alt={slot.alt}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover ${slowZoom ? 'hero-slow-zoom' : ''} ${imageClassName}`}
            style={{
              objectPosition: `${slot.focalX ?? 50}% ${slot.focalY ?? 50}%`,
              transform: slowZoom ? undefined : `scale(${scale})`,
            }}
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_30%_25%,rgba(200,146,26,0.18),transparent_55%),linear-gradient(160deg,#161511_0%,#0F0F0D_100%)]" />
        )}
      </div>

      {/* Measured contrast scrim */}
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${overlayClassName}`} />

      {/* Subtle architectural hairline sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C8921A]/40 to-transparent"
      />

      {/* Counter-Parallax Foreground Content Layer */}
      <div
        className="relative z-10 w-full"
        style={{
          transform: `translate3d(0, ${fgOffset}px, 0)`,
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </section>
  );
}
