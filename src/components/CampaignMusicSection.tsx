import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Mail,
  MessageCircle,
  Music2,
  Pause,
  Play,
  Share2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { CampaignSong, MediaSlot } from '../types';
import { formatTelHref, isSafeExternalUrl, parseEmails, parsePhoneEntries } from '../utils/contact';
import { copyTextToClipboard, resolveShareUrl } from '../utils/clipboard';
import { Reveal } from './Reveal';

interface CampaignMusicSectionProps {
  song: CampaignSong;
  artwork: MediaSlot;
  contactPhone: string;
  contactEmail: string;
  plightsFacebookUrl?: string;
  royaltyFacebookUrl?: string;
  socialXUrl?: string;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function CampaignMusicSection({
  song,
  artwork,
  contactPhone,
  contactEmail,
  plightsFacebookUrl,
  royaltyFacebookUrl,
  socialXUrl,
}: CampaignMusicSectionProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showLyrics, setShowLyrics] = useState(true);
  const [copied, setCopied] = useState(false);
  const [audioError, setAudioError] = useState('');

  const hasAudio = Boolean(song.audioUrl);

  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setAudioError('');
  }, [song.audioUrl]);

  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      audioEl?.pause();
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio || !hasAudio) return;
    setAudioError('');
    try {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        await audio.play();
        setIsPlaying(true);
      }
    } catch {
      setAudioError('Unable to start playback. Please check the uploaded audio file.');
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleSeek = (value: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(value)) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  const shareUrl = resolveShareUrl('#campaign');
  const shareText = `${song.title} by ${song.artist} — ${song.tagline}`;
  const safePlightsFb = isSafeExternalUrl(plightsFacebookUrl);
  const safeRoyaltyFb = isSafeExternalUrl(royaltyFacebookUrl);
  const safeSocialX = isSafeExternalUrl(socialXUrl);

  const handleCopyShare = async () => {
    const textToCopy = `${shareText} ${shareUrl}`.trim();
    const ok = await copyTextToClipboard(textToCopy);
    setCopied(ok);
    if (ok) {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const hasLyrics = song.lyrics.trim().length > 0;

  return (
    <section id="campaign" className="section-pad relative bg-[#F2EDE3]">
      <div className="page-shell">
        <Reveal>
          <div className="border-b border-[#D9CFBC] pb-8 sm:pb-10">
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C6F0F]">
              {song.subtitle || 'Official Campaign Anthem'}
            </p>
            <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <h2 className="display-section font-medium text-[#171614]">
                {song.title}
              </h2>
              <p className="font-editorial text-2xl italic text-[#9C6F0F]">
                {song.tagline || 'We Stand With Mothers.'}
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Campaign Artwork + Audio Player */}
          <div className="lg:col-span-5">
            <Reveal>
              <div className="relative aspect-square w-full overflow-hidden border border-[#DED5C4] bg-[#0F0F0D]">
                <img
                  src={artwork.url}
                  alt={artwork.alt || `${song.title} campaign artwork`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                  style={{
                    objectPosition: `${artwork.focalX ?? 50}% ${artwork.focalY ?? 50}%`,
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0F0F0D]/70 via-transparent to-transparent"
                />
                <div className="absolute inset-x-6 bottom-6 text-white">
                  <p className="text-xs tracking-[0.18em] uppercase text-[#E0B34C]">
                    Performed By
                  </p>
                  <p className="mt-1 font-editorial text-3xl font-medium tracking-wide">
                    {song.artist}
                  </p>
                </div>
              </div>

              {/* Player Controls */}
              <div className="mt-6 border border-[#DED5C4] bg-[#FAF8F4] p-6">
                {hasAudio ? (
                  <>
                    <audio
                      ref={audioRef}
                      src={song.audioUrl}
                      preload="metadata"
                      onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                      onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                      onEnded={() => setIsPlaying(false)}
                      onError={() =>
                        setAudioError('Audio playback could not load this recording.')
                      }
                    />
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={togglePlay}
                        aria-label={isPlaying ? 'Pause campaign song' : 'Play campaign song'}
                        className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0F0F0D] text-[#FAF8F4] transition-colors hover:bg-[#9C6F0F]"
                      >
                        {isPlaying ? (
                          <Pause className="h-5 w-5" />
                        ) : (
                          <Play className="ml-0.5 h-5 w-5" />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-[#171614]">{song.title}</p>
                        <p className="truncate text-sm text-[#615B50]">{song.artist}</p>
                      </div>

                      <button
                        type="button"
                        onClick={toggleMute}
                        aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D8CEBB] text-[#3A362E] transition-colors hover:border-[#9C6F0F] hover:text-[#171614]"
                      >
                        {isMuted ? (
                          <VolumeX className="h-4 w-4" />
                        ) : (
                          <Volume2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    <div className="mt-5">
                      <input
                        type="range"
                        min={0}
                        max={duration || 100}
                        step={0.1}
                        value={currentTime}
                        onChange={(e) => handleSeek(Number(e.target.value))}
                        aria-label="Seek track position"
                        className="plights-range w-full"
                      />
                      <div className="mt-1.5 flex justify-between text-xs text-[#615B50] tabular-nums">
                        <span>{formatTime(currentTime)}</span>
                        <span>{formatTime(duration)}</span>
                      </div>
                    </div>

                    {audioError && (
                      <p className="mt-3 text-sm text-[#8F1D1D]">{audioError}</p>
                    )}
                  </>
                ) : (
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#D8CEBB] text-[#9C6F0F]">
                      <Music2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-medium text-[#171614]">
                        Master Recording Pending Upload
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[#615B50]">
                        No placeholder or generated audio is used. Upload the official master recording for <span className="font-medium text-[#171614]">{song.title}</span> by {song.artist} through the Administrator Dashboard to enable playback.
                      </p>
                    </div>
                  </div>
                )}

                {/* Genuine Destinations: Share & Connect */}
                <div className="mt-6 border-t border-[#E6DEC9] pt-5">
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#615B50]">
                    Share & Connect
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5 sm:mt-3 sm:gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyShare}
                      className="inline-flex h-7.5 items-center gap-1 rounded-full border border-[#D8CEBB] px-2.5 text-[11px] font-medium text-[#2F2C26] transition-colors hover:border-[#9C6F0F] hover:text-[#171614] sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-xs"
                    >
                      {copied ? (
                        <Check className="h-3 w-3 text-[#1B5E3A] sm:h-3.5 sm:w-3.5" />
                      ) : (
                        <Share2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      )}
                      <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
                    </button>

                    {parsePhoneEntries(contactPhone).map((phone) => {
                      const shortLabel = /sam/i.test(phone.label)
                        ? 'WhatsApp (Sam Shane)'
                        : phone.label
                          ? `WhatsApp (${phone.label.replace(/\s*\(whatsapp\)\s*/i, '').trim()})`
                          : 'WhatsApp';
                      return (
                        <a
                          key={phone.raw}
                          href={
                            phone.isWhatsApp && phone.digits
                              ? `https://wa.me/${phone.digits}?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`
                              : formatTelHref(phone.number)
                          }
                          target={phone.isWhatsApp && phone.digits ? '_blank' : undefined}
                          rel={phone.isWhatsApp && phone.digits ? 'noopener noreferrer' : undefined}
                          className="inline-flex h-7.5 items-center gap-1 rounded-full border border-[#D8CEBB] px-2.5 text-[11px] font-medium text-[#2F2C26] transition-colors hover:border-[#9C6F0F] hover:text-[#171614] sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-xs"
                        >
                          <MessageCircle className="h-3 w-3 text-[#9C6F0F] sm:h-3.5 sm:w-3.5" />
                          <span>{shortLabel}</span>
                        </a>
                      );
                    })}

                    {safePlightsFb && (
                      <a
                        href={safePlightsFb}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-7.5 items-center rounded-full border border-[#D8CEBB] px-2.5 text-[11px] font-medium text-[#2F2C26] transition-colors hover:border-[#9C6F0F] hover:text-[#171614] sm:h-9 sm:px-3.5 sm:text-xs"
                      >
                        Plights Facebook
                      </a>
                    )}

                    {safeRoyaltyFb && (
                      <a
                        href={safeRoyaltyFb}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-7.5 items-center rounded-full border border-[#D8CEBB] px-2.5 text-[11px] font-medium text-[#2F2C26] transition-colors hover:border-[#9C6F0F] hover:text-[#171614] sm:h-9 sm:px-3.5 sm:text-xs"
                      >
                        Royalty Facebook
                      </a>
                    )}

                    {(() => {
                      const emails = parseEmails(contactEmail);
                      if (emails.length === 0) return null;
                      const primary = emails[0];
                      const cc = emails.slice(1).join(',');
                      const mailHref = `mailto:${primary}${
                        cc ? `?cc=${encodeURIComponent(cc)}&` : '?'
                      }subject=${encodeURIComponent(song.title)}`;
                      return (
                        <a
                          href={mailHref}
                          className="inline-flex h-7.5 items-center gap-1 rounded-full border border-[#D8CEBB] px-2.5 text-[11px] font-medium text-[#2F2C26] transition-colors hover:border-[#9C6F0F] hover:text-[#171614] sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-xs"
                        >
                          <Mail className="h-3 w-3 text-[#9C6F0F] sm:h-3.5 sm:w-3.5" />
                          <span>Email</span>
                        </a>
                      );
                    })()}

                    {safeSocialX && (
                      <a
                        href={safeSocialX}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-7.5 items-center rounded-full border border-[#D8CEBB] px-2.5 text-[11px] font-medium text-[#2F2C26] transition-colors hover:border-[#9C6F0F] hover:text-[#171614] sm:h-9 sm:px-3.5 sm:text-xs"
                      >
                        X
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Lyrics Panel */}
          <div className="lg:col-span-7">
            <Reveal delayMs={100}>
              <div className="border border-[#DED5C4] bg-[#FAF8F4] p-5 sm:p-8 lg:p-10">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6DEC9] pb-5">
                  <div>
                    <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#9C6F0F]">
                      Official Lyrics
                    </p>
                    <h3 className="mt-1 font-editorial text-2xl font-medium text-[#171614]">
                      {song.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLyrics((prev) => !prev)}
                    className="rounded-full border border-[#D8CEBB] px-4 py-1.5 text-xs font-medium tracking-[0.1em] uppercase text-[#3A362E] transition-colors hover:border-[#9C6F0F] hover:text-[#171614]"
                  >
                    {showLyrics ? 'Hide Lyrics' : 'Show Lyrics'}
                  </button>
                </div>

                {showLyrics && (
                  <div className="mt-7">
                    {hasLyrics ? (
                      <div className="max-h-[480px] overflow-y-auto pr-2 font-editorial text-xl leading-[1.75] whitespace-pre-line text-[#26231F] sm:text-[1.35rem]">
                        {song.lyrics}
                      </div>
                    ) : (
                      <div className="py-10 text-left">
                        <p className="font-editorial text-2xl italic leading-relaxed text-[#4C473E]">
                          “We stand with mothers — lifting voices, honouring sacrifice, and carrying hope across every border.”
                        </p>
                        <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#615B50]">
                          The official song lyrics document was not attached during initial website build. To preserve authenticity, no lyrics have been fabricated. The administrator can paste the exact official lyrics inside the Administrator Dashboard at any time, and they will publish here immediately.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-8 border-t border-[#E6DEC9] pt-6">
                  <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#171614]">
                    We Stand With Mothers.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
