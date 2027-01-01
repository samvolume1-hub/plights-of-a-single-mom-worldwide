import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { MediaSlot } from '../types';
import { useScrollProgress } from '../hooks/useParallax';

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Our Mission', href: '#mission' },
  { label: 'Empowerment', href: '#empowerment' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Campaign', href: '#campaign' },
  { label: 'Get Involved', href: '#get-involved' },
  { label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  logoMono: MediaSlot;
  orgName: string;
}

export function Navbar({ logoMono, orgName }: NavbarProps) {
  const { progress, scrolled } = useScrollProgress();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onViewportChange = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onViewportChange, { passive: true });
    window.addEventListener('orientationchange', onViewportChange, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('orientationchange', onViewportChange);
    };
  }, []);

  const handleNavClick = (href: string) => {
    setMenuOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 pt-[env(safe-area-inset-top)] transition-colors duration-300 ${
          scrolled
            ? 'border-b border-[#E4DCCB] bg-[#FAF8F4]/95 text-[#171614] backdrop-blur-md'
            : 'border-b border-white/10 bg-[#0F0F0D]/45 text-[#FAF8F4] backdrop-blur-sm'
        }`}
      >
        <div className="page-shell landscape-header-row flex h-15 items-center justify-between gap-3 sm:h-16 lg:h-[72px] lg:gap-5 2xl:h-20">
          {/* Brand lockup */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#home');
            }}
            className="flex min-w-0 shrink items-center gap-2.5 whitespace-nowrap xl:gap-3"
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full transition-all duration-300 sm:h-9 sm:w-9 2xl:h-10 2xl:w-10 ${
                scrolled
                  ? 'bg-[#F2EDE3] ring-1 ring-[#D4C7AE]'
                  : 'bg-[#F2EDE3] ring-1 ring-[#C8921A]/50'
              }`}
            >
              <img
                src={logoMono.url}
                alt={orgName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain p-0.5 mix-blend-multiply"
              />
            </div>
            <span className="truncate font-editorial text-lg font-semibold tracking-wide sm:text-xl 2xl:text-2xl">
              Plights Worldwide
            </span>
          </a>

          {/* Full desktop navigation visible on 1024px+ standard laptops */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-3.5 lg:flex xl:gap-6"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className={`relative shrink-0 whitespace-nowrap py-1 text-[11px] font-medium tracking-[0.08em] uppercase transition-colors after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-[#C8921A] after:transition-all after:duration-200 hover:after:w-full xl:text-xs xl:tracking-[0.12em] 2xl:text-[13px] ${
                  scrolled
                    ? 'text-[#3A362E] hover:text-[#171614]'
                    : 'text-[#F2EDE3]/90 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Mobile & small tablet menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors lg:hidden ${
              scrolled
                ? 'border-[#D7CEBC] text-[#171614] hover:bg-[#F2EDE3]'
                : 'border-white/25 text-[#FAF8F4] hover:bg-white/10'
            }`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Hairline reading progress indicator */}
        <div className="h-[2px] w-full bg-transparent">
          <div
            className="h-full bg-[#C8921A] transition-[width] duration-100 ease-out"
            style={{ width: `${Math.round(progress * 1000) / 10}%` }}
          />
        </div>
      </header>

      {/* Mobile & small tablet navigation drawer */}
      {menuOpen && (
        <div
          className="safe-drawer fixed inset-0 z-50 flex max-h-[100dvh] flex-col overflow-y-auto bg-[#0F0F0D]/97 text-[#FAF8F4] backdrop-blur-md lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="flex items-center justify-between border-b border-white/15 pb-4 sm:pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F2EDE3] ring-1 ring-[#C8921A]/50">
                <img
                  src={logoMono.url}
                  alt={orgName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain p-0.5 mix-blend-multiply"
                />
              </div>
              <span className="font-editorial text-xl font-semibold tracking-wide">
                Plights Worldwide
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-[#FAF8F4] hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="landscape-drawer-grid mt-6 flex flex-col divide-y divide-white/10 sm:mt-8">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href);
                }}
                className="py-4 font-editorial text-2xl font-medium tracking-wide text-[#F2EDE3] transition-colors hover:text-[#E0B34C]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <p className="mt-8 text-xs tracking-[0.14em] uppercase text-[#C8921A]">
            No mother should have to face her struggles alone.
          </p>
        </div>
      )}
    </>
  );
}
