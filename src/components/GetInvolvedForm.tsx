import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { submitEnquiry } from '../utils/api';

const INTEREST_OPTIONS = [
  'Supporter',
  'Volunteer',
  'Advocate',
  'Mentor',
  'Corporate Partner',
  'Community Partner',
  'Donor / Sponsor',
  'General Enquiry',
];

interface GetInvolvedFormProps {
  selectedInterest?: string;
}

export function GetInvolvedForm({ selectedInterest }: GetInvolvedFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [interest, setInterest] = useState(selectedInterest || 'Supporter');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    notificationSent: boolean;
  } | null>(null);

  useEffect(() => {
    if (selectedInterest && INTEREST_OPTIONS.includes(selectedInterest)) {
      setInterest(selectedInterest);
    }
  }, [selectedInterest]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedCountry = country.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (trimmedCountry.length < 2) {
      setError('Please enter your country of residence.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setError('Please share a brief message (at least 10 characters).');
      return;
    }
    if (!consent) {
      setError('Please confirm your consent to be contacted regarding your enquiry.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitEnquiry({
        fullName: trimmedName,
        email: trimmedEmail,
        country: trimmedCountry,
        organisation: organisation.trim(),
        interest,
        message: trimmedMessage,
        consent,
      });
      setConfirmation({
        referenceId: result.referenceId,
        notificationSent: result.notificationSent,
      });
      setFullName('');
      setEmail('');
      setCountry('');
      setOrganisation('');
      setMessage('');
      setConsent(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your enquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="border border-[#CFC5B0] bg-[#FAF8F4] p-8 sm:p-10">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="mt-1 h-7 w-7 shrink-0 text-[#1B5E3A]" />
          <div>
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#1B5E3A]">
              Enquiry Received
            </p>
            <h3 className="mt-2 font-editorial text-3xl font-medium text-[#171614]">
              Thank You for Standing With Mothers.
            </h3>
            <p className="mt-3 text-base leading-relaxed text-[#4C473E]">
              Your submission has been securely recorded. Reference number:{' '}
              <span className="font-semibold text-[#171614] tabular-nums">
                {confirmation.referenceId}
              </span>
              .
            </p>
            <p className="mt-2 text-sm text-[#615B50]">
              {confirmation.notificationSent
                ? 'Our team has been notified and will respond using the email address you provided.'
                : 'Your message is safely saved in the Administrator Inbox for review.'}
            </p>
            <button
              type="button"
              onClick={() => setConfirmation(null)}
              className="mt-6 inline-flex items-center rounded-full border border-[#171614] px-6 py-2.5 text-xs font-medium tracking-[0.14em] uppercase text-[#171614] transition-colors hover:bg-[#171614] hover:text-[#FAF8F4]"
            >
              Send Another Enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#DED5C4] bg-[#FAF8F4] p-5 sm:p-8 lg:p-10"
      noValidate
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enq-fullname"
            className="block text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]"
          >
            Full Name *
          </label>
          <input
            id="enq-fullname"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-2 w-full border border-[#D4CAB6] bg-white px-4 py-3 text-sm text-[#171614] placeholder:text-[#8A8275] focus:border-[#9C6F0F] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="enq-email"
            className="block text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]"
          >
            Email Address *
          </label>
          <input
            id="enq-email"
            type="email"
            autoComplete="email"
            required
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-2 w-full border border-[#D4CAB6] bg-white px-4 py-3 text-sm text-[#171614] placeholder:text-[#8A8275] focus:border-[#9C6F0F] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="enq-country"
            className="block text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]"
          >
            Country *
          </label>
          <input
            id="enq-country"
            type="text"
            autoComplete="country-name"
            required
            maxLength={100}
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Your country of residence"
            className="mt-2 w-full border border-[#D4CAB6] bg-white px-4 py-3 text-sm text-[#171614] placeholder:text-[#8A8275] focus:border-[#9C6F0F] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="enq-org"
            className="block text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]"
          >
            Organisation (Optional)
          </label>
          <input
            id="enq-org"
            type="text"
            autoComplete="organization"
            maxLength={140}
            value={organisation}
            onChange={(e) => setOrganisation(e.target.value)}
            placeholder="Church, NGO, business, or institution"
            className="mt-2 w-full border border-[#D4CAB6] bg-white px-4 py-3 text-sm text-[#171614] placeholder:text-[#8A8275] focus:border-[#9C6F0F] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="enq-interest"
          className="block text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]"
        >
          Area of Interest *
        </label>
        <select
          id="enq-interest"
          value={interest}
          onChange={(e) => setInterest(e.target.value)}
          className="mt-2 w-full border border-[#D4CAB6] bg-white px-4 py-3 text-sm text-[#171614] focus:border-[#9C6F0F] focus:outline-none"
        >
          {INTEREST_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5">
        <label
          htmlFor="enq-message"
          className="block text-xs font-medium tracking-[0.14em] uppercase text-[#4C473E]"
        >
          Message *
        </label>
        <textarea
          id="enq-message"
          rows={5}
          required
          maxLength={2500}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us how you would like to support, partner, volunteer, or connect with the movement."
          className="mt-2 w-full resize-y border border-[#D4CAB6] bg-white px-4 py-3 text-sm text-[#171614] placeholder:text-[#8A8275] focus:border-[#9C6F0F] focus:outline-none"
        />
      </div>

      <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#4C473E]">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 accent-[#9C6F0F]"
        />
        <span>
          I consent to Plights of a Single Mom Worldwide securely storing this enquiry and contacting me using the details provided.
        </span>
      </label>

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-[#8F1D1D]">
          {error}
        </p>
      )}

      <div className="mt-7">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 items-center justify-center gap-2.5 rounded-full bg-[#0F0F0D] px-8 text-xs font-semibold tracking-[0.16em] uppercase text-[#FAF8F4] transition-colors hover:bg-[#9C6F0F] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Sending</span>
            </>
          ) : (
            <>
              <Send className="h-3.5 w-3.5" />
              <span>Submit Enquiry</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
