import { Lock, Mail, MessageCircle } from 'lucide-react';
import type { MediaSlot, SiteContent } from '../types';
import { formatTelHref, isSafeExternalUrl, parseEmails, parsePhoneEntries } from '../utils/contact';

interface FooterProps {
  logoPrimary: MediaSlot;
  content: SiteContent;
  onOpenLegal: (mode: 'privacy' | 'terms') => void;
  onOpenAdmin: () => void;
}

const FOOTER_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'The Reality', href: '#reality' },
  { label: 'About', href: '#about' },
  { label: 'Our Mission', href: '#mission' },
  { label: 'Empowerment', href: '#empowerment' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'Campaign Song', href: '#campaign' },
  { label: 'Get Involved', href: '#get-involved' },
];

export function Footer({ logoPrimary, content, onOpenLegal, onOpenAdmin }: FooterProps) {
  const socials = [
    { label: 'Plights Official Facebook', url: isSafeExternalUrl(content.socialFacebook) },
    { label: 'Royalty Facebook Page', url: isSafeExternalUrl(content.socialRoyaltyFacebook) },
    { label: 'Instagram', url: isSafeExternalUrl(content.socialInstagram) },
    { label: 'YouTube', url: isSafeExternalUrl(content.socialYoutube) },
    { label: 'X', url: isSafeExternalUrl(content.socialX) },
  ].filter((s) => Boolean(s.url));

  const emails = parseEmails(content.contactEmail);
  const phones = parsePhoneEntries(content.contactPhone);

  const scrollTo = (href: string) => {
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-white/10 bg-[#0B0B09] text-[#E4DCCB]">
      <div className="page-shell py-14 sm:py-20 2xl:py-24">
        <div className="grid grid-cols-1 gap-10 sm:gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F2EDE3] p-1.5 ring-1 ring-[#C8921A]/45 shadow-lg sm:h-24 sm:w-24">
                <img
                  src={logoPrimary.url}
                  alt={logoPrimary.alt || content.organizationName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain mix-blend-multiply"
                />
              </div>
              <div>
                <h3 className="font-editorial text-2xl font-medium text-white">
                  {content.organizationName}
                </h3>
                <p className="mt-1 text-xs tracking-[0.14em] uppercase text-[#E0B34C]">
                  {content.centralMessage}
                </p>
              </div>
            </div>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-[#E4DCCB]/75">
              {content.footerDescription}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-medium tracking-[0.2em] uppercase text-[#E0B34C]">
              Explore
            </h4>
            <ul className="mt-5 grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm md:grid-cols-1">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(link.href);
                    }}
                    className="text-[#E4DCCB]/80 transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Social Column */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-medium tracking-[0.2em] uppercase text-[#E0B34C]">
              Contact & Connect
            </h4>
            <div className="mt-5 space-y-3 text-sm text-[#E4DCCB]/85">
              {phones.map((phone) => (
                <a
                  key={phone.raw}
                  href={
                    phone.isWhatsApp && phone.digits
                      ? `https://wa.me/${phone.digits}`
                      : formatTelHref(phone.number)
                  }
                  target={phone.isWhatsApp && phone.digits ? '_blank' : undefined}
                  rel={phone.isWhatsApp && phone.digits ? 'noopener noreferrer' : undefined}
                  className="flex items-start gap-2.5 transition-colors hover:text-white"
                >
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E0B34C]" />
                  <span>
                    <span className="font-medium text-white tabular-nums">{phone.number}</span>
                    {phone.label && (
                      <span className="block text-xs text-[#E4DCCB]/70">{phone.label}</span>
                    )}
                  </span>
                </a>
              ))}

              {emails.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {emails.map((email) => (
                    <a
                      key={email}
                      href={`mailto:${email}`}
                      className="flex items-center gap-2.5 transition-colors hover:text-white"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#E0B34C]" />
                      <span className="break-all sm:break-normal">{email}</span>
                    </a>
                  ))}
                </div>
              )}

              {phones.length === 0 && emails.length === 0 && (
                <p className="text-[#E4DCCB]/60">
                  Direct inquiries can be submitted via the{' '}
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo('#contact');
                    }}
                    className="underline decoration-[#C8921A] underline-offset-4 hover:text-white"
                  >
                    contact form
                  </a>
                  .
                </p>
              )}

              {content.contactAddress && <p>{content.contactAddress}</p>}
              {content.registrationDetails && (
                <p className="pt-1 text-xs text-[#E4DCCB]/60">{content.registrationDetails}</p>
              )}
            </div>

            {socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-4 text-xs font-medium tracking-[0.14em] uppercase">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#E4DCCB]/80 underline decoration-white/25 underline-offset-4 transition-colors hover:border-[#E0B34C] hover:text-[#E0B34C]"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#E4DCCB]/60 sm:flex-row sm:items-center">
          <p>{content.copyrightText}</p>
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => onOpenLegal('privacy')}
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenLegal('terms')}
              className="transition-colors hover:text-white"
            >
              Terms & Conditions
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[#E0B34C]"
            >
              <Lock className="h-3 w-3" />
              <span>Admin</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
