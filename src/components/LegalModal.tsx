import { useEffect } from 'react';
import { X } from 'lucide-react';
import { formatTelHref, parseEmails, parsePhoneEntries } from '../utils/contact';

interface LegalModalProps {
  mode: 'privacy' | 'terms' | null;
  orgName: string;
  contactEmail: string;
  contactPhone?: string;
  onClose: () => void;
}

export function LegalModal({
  mode,
  orgName,
  contactEmail,
  contactPhone = '',
  onClose,
}: LegalModalProps) {
  useEffect(() => {
    if (!mode) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mode, onClose]);

  if (!mode) return null;

  const emails = parseEmails(contactEmail);
  const phones = parsePhoneEntries(contactPhone);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0F0D]/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto border border-[#D8CEBB] bg-[#FAF8F4] p-7 text-[#171614] sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E3DAC8] pb-5">
          <h2 className="font-editorial text-3xl font-medium">
            {mode === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D8CEBB] text-[#3A362E] hover:bg-[#F2EDE3]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#4C473E]">
          {mode === 'privacy' ? (
            <>
              <p>
                {orgName} respects the privacy and dignity of every visitor, supporter, and partner. This notice explains how information submitted through our website enquiry form is handled.
              </p>
              <p>
                <strong>Information Collected:</strong> When you submit the Get Involved or Contact form, we collect the details you voluntarily provide: full name, email address, country, optional organisation name, area of interest, message, and contact consent.
              </p>
              <p>
                <strong>How We Use Information:</strong> Submitted details are used solely to review and respond to your enquiry, volunteer offer, mentorship interest, or partnership proposal. We do not sell or trade personal information.
              </p>
              <p>
                <strong>Data Access & Removal:</strong> You may request access to, correction of, or deletion of your enquiry details at any time by contacting{' '}
                {emails.length > 0 ? (
                  emails.map((email, idx) => (
                    <span key={email}>
                      <a
                        href={`mailto:${email}`}
                        className="underline decoration-[#C8921A] underline-offset-2 text-[#171614]"
                      >
                        {email}
                      </a>
                      {idx < emails.length - 1 ? ' or ' : ''}
                    </span>
                  ))
                ) : (
                  'the initiative through the official contact details published on this site'
                )}
                {phones.length > 0 && (
                  <>
                    {' '}
                    or via{' '}
                    {phones.map((phone, idx) => (
                      <span key={phone.raw}>
                        <a
                          href={
                            phone.isWhatsApp && phone.digits
                              ? `https://wa.me/${phone.digits}`
                              : formatTelHref(phone.number)
                          }
                          target={phone.isWhatsApp && phone.digits ? '_blank' : undefined}
                          rel={phone.isWhatsApp && phone.digits ? 'noopener noreferrer' : undefined}
                          className="underline decoration-[#C8921A] underline-offset-2 text-[#171614] tabular-nums"
                        >
                          {phone.number}
                        </a>
                        {phone.label ? ` (${phone.label})` : ''}
                        {idx < phones.length - 1 ? ' / ' : ''}
                      </span>
                    ))}
                  </>
                )}
                .
              </p>
            </>
          ) : (
            <>
              <p>
                By accessing the {orgName} website, you agree to use its content respectfully and in accordance with applicable laws.
              </p>
              <p>
                <strong>Brand & Media Rights:</strong> The Plights of a Single Mom Worldwide logo, motto, photographs, campaign artwork, and song materials are protected and may not be misrepresented, commercially redistributed, or altered without written permission.
              </p>
              <p>
                <strong>Initiative Scope:</strong> Empowerment pathways described on this website represent proposed areas of advocacy, awareness, and future development unless explicitly stated otherwise. No unverified operational claims are made.
              </p>
              <p>
                <strong>External Links:</strong> Optional social sharing or external social profile links lead to third-party platforms governed by their own terms and privacy policies.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
