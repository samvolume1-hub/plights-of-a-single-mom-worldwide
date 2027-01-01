import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  Link2,
  Mail,
  MessageCircle,
  Share2,
  X,
} from 'lucide-react';
import { copyTextToClipboard, resolveShareUrl } from '../utils/clipboard';
import { isSafeExternalUrl } from '../utils/contact';

interface FloatingShareButtonProps {
  orgName: string;
  tagline: string;
  logoUrl: string;
  plightsFacebookUrl?: string;
  royaltyFacebookUrl?: string;
  hidden?: boolean;
}

export function FloatingShareButton({
  orgName,
  tagline,
  logoUrl,
  plightsFacebookUrl,
  royaltyFacebookUrl,
  hidden = false,
}: FloatingShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setCanNativeShare(
      typeof navigator !== 'undefined' && typeof navigator.share === 'function',
    );
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (hidden && open) setOpen(false);
  }, [hidden, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
    };
  }, [open]);

  if (hidden) return null;

  const shareUrl = resolveShareUrl();
  const safePlightsFb = isSafeExternalUrl(plightsFacebookUrl);
  const safeRoyaltyFb = isSafeExternalUrl(royaltyFacebookUrl);
  const shareTitle = orgName || 'Plights of a Single Mom Worldwide';
  const shareText = `${shareTitle} — ${tagline || 'Lifting Mothers. Restoring Dignity. Empowering Families. Changing Lives.'}`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);
  const encodedFull = encodeURIComponent(`${shareText} ${shareUrl}`.trim());

  const handleCopyLink = async () => {
    const ok = await copyTextToClipboard(shareUrl);
    setCopied(ok);
    if (ok) {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: shareUrl,
      });
      setOpen(false);
    } catch {
      // User dismissed share sheet — no error message needed
    }
  };

  const platformLinks = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodedFull}`,
      icon: <MessageCircle className="h-4 w-4 text-[#C8921A]" />,
      external: true,
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: (
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-[#171614] text-[10px] font-bold leading-none text-[#FAF8F4]">
          f
        </span>
      ),
      external: true,
    },
    {
      name: 'X (Twitter)',
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      icon: (
        <span className="inline-flex h-4 w-4 items-center justify-center text-[13px] font-bold leading-none text-[#171614]">
          𝕏
        </span>
      ),
      external: true,
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      icon: (
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm bg-[#171614] text-[9px] font-bold leading-none text-[#FAF8F4]">
          in
        </span>
      ),
      external: true,
    },
    {
      name: 'Email',
      href: `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodedFull}`,
      icon: <Mail className="h-4 w-4 text-[#C8921A]" />,
      external: false,
    },
  ];

  return (
    <div
      ref={containerRef}
      className="fixed bottom-[max(0.875rem,env(safe-area-inset-bottom))] right-[max(0.875rem,env(safe-area-inset-right))] z-40 flex flex-col items-end gap-2.5 sm:bottom-6 sm:right-6"
    >
      {open && (
        <div
          id="floating-share-menu"
          role="dialog"
          aria-label="Share this website"
          className="max-h-[calc(100dvh-5.5rem)] w-[min(18.5rem,calc(100vw-1.75rem))] overflow-y-auto border border-[#C8921A]/40 bg-[#FAF8F4] text-[#171614] shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2.5 border-b border-[#E5DEC9] bg-[#0F0F0D] px-4 py-3 text-[#FAF8F4]">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#C8921A]/70 bg-[#FAF8F4] p-0.5">
                <img
                  src={logoUrl}
                  alt={shareTitle}
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold tracking-[0.14em] uppercase text-[#E0B34C]">
                  Share Campaign
                </p>
                <p className="truncate text-xs text-[#E4DCCB]">{shareTitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close share menu"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#E4DCCB]/80 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B34C]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Share actions */}
          <div className="space-y-1.5 p-3">
            {canNativeShare && (
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0F0F0D] px-4 py-2 text-xs font-semibold tracking-[0.1em] uppercase text-[#FAF8F4] transition-colors hover:bg-[#9C6F0F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8921A]"
              >
                <Share2 className="h-3.5 w-3.5 text-[#E0B34C]" />
                <span>Share via Device</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="flex w-full items-center justify-between rounded-md border border-[#D8CEBB] bg-white/80 px-3 py-2 text-xs font-medium text-[#171614] transition-colors hover:border-[#C8921A] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8921A]"
            >
              <span className="inline-flex items-center gap-2.5">
                {copied ? (
                  <Check className="h-4 w-4 text-[#1B5E3A]" />
                ) : (
                  <Link2 className="h-4 w-4 text-[#9C6F0F]" />
                )}
                <span>{copied ? 'Link Copied to Clipboard' : 'Copy Website Link'}</span>
              </span>
              {copied && (
                <span className="text-[10px] font-semibold tracking-wider uppercase text-[#1B5E3A]">
                  Done
                </span>
              )}
            </button>

            <div className="grid grid-cols-1 gap-1 pt-1">
              {platformLinks.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target={item.external ? '_blank' : undefined}
                  rel={item.external ? 'noopener noreferrer' : undefined}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-md px-3 py-2 text-xs font-medium text-[#2F2C26] transition-colors hover:bg-[#EFE9DC] hover:text-[#171614] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8921A]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    {item.icon}
                    <span>Share on {item.name}</span>
                  </span>
                  {item.external && (
                    <ExternalLink className="h-3 w-3 text-[#615B50]/70" />
                  )}
                </a>
              ))}
            </div>

            {(safePlightsFb || safeRoyaltyFb) && (
              <div className="mt-2 border-t border-[#E5DEC9] pt-2.5">
                <p className="mb-1.5 px-1 text-[10px] font-semibold tracking-[0.14em] uppercase text-[#615B50]">
                  Official Pages
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {safePlightsFb && (
                    <a
                      href={safePlightsFb}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-7 items-center gap-1 rounded-full border border-[#D8CEBB] px-2.5 text-[11px] font-medium text-[#2F2C26] transition-colors hover:border-[#C8921A] hover:text-[#171614]"
                    >
                      <span>Plights Facebook</span>
                      <ExternalLink className="h-2.5 w-2.5 text-[#9C6F0F]" />
                    </a>
                  )}
                  {safeRoyaltyFb && (
                    <a
                      href={safeRoyaltyFb}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-7 items-center gap-1 rounded-full border border-[#D8CEBB] px-2.5 text-[11px] font-medium text-[#2F2C26] transition-colors hover:border-[#C8921A] hover:text-[#171614]"
                    >
                      <span>Royalty Facebook</span>
                      <ExternalLink className="h-2.5 w-2.5 text-[#9C6F0F]" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pinned Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="floating-share-menu"
        aria-label={open ? 'Close share menu' : 'Share this website on social media'}
        className="group inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-[#C8921A]/80 bg-[#0F0F0D]/95 px-3 text-[#FAF8F4] shadow-[0_8px_28px_rgba(15,15,13,0.42)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E0B34C] hover:bg-[#1C1A15] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E0B34C] focus-visible:ring-offset-2 sm:h-11 sm:px-4"
      >
        {open ? (
          <X className="h-4 w-4 text-[#E0B34C]" />
        ) : (
          <Share2 className="h-4 w-4 text-[#E0B34C] transition-transform duration-200 group-hover:scale-110" />
        )}
        <span className="hidden text-xs font-semibold tracking-[0.14em] uppercase sm:inline">
          {open ? 'Close' : 'Share'}
        </span>
      </button>
    </div>
  );
}
