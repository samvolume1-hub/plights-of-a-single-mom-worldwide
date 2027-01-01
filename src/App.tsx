import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Globe2,
  Handshake,
  Heart,
  Loader2,
  Mail,
  MessageCircle,
  Users,
} from 'lucide-react';
import type { PublicSitePayload } from './types';
import { fetchPublicSite } from './utils/api';
import { formatTelHref, isSafeExternalUrl, parseEmails, parsePhoneEntries } from './utils/contact';
import { Navbar } from './components/Navbar';
import { ParallaxBackdrop } from './components/ParallaxBackdrop';
import { Reveal } from './components/Reveal';
import { GalleryCarousel } from './components/GalleryCarousel';
import { CampaignMusicSection } from './components/CampaignMusicSection';
import { GetInvolvedForm } from './components/GetInvolvedForm';
import { Footer } from './components/Footer';
import { LegalModal } from './components/LegalModal';
import { AdminDashboard } from './components/AdminDashboard';
import { FloatingShareButton } from './components/FloatingShareButton';

const REALITIES = [
  {
    num: '01',
    title: 'Financial Hardship',
    text: 'Balancing every household expense on a single income while striving to protect children’s daily needs and dignity.',
  },
  {
    num: '02',
    title: 'Unemployment & Fragile Work',
    text: 'Informal trade and precarious hours often leave mothers working late into the night without safety nets or stability.',
  },
  {
    num: '03',
    title: 'Limited Educational Access',
    text: 'Interruptions to schooling and skills training restrict pathways to sustainable careers and long-term independence.',
  },
  {
    num: '04',
    title: 'Social Stigma',
    text: 'Unfair judgement and silence can isolate mothers who deserve admiration, respect, and compassionate understanding.',
  },
  {
    num: '05',
    title: 'Housing Insecurity',
    text: 'Rising rents and unstable living conditions place constant strain on families working to build a safe home.',
  },
  {
    num: '06',
    title: 'Childcare Pressures',
    text: 'Without reliable childcare, pursuing employment, vocational training, or rest becomes an almost impossible balance.',
  },
  {
    num: '07',
    title: 'Emotional & Practical Weight',
    text: 'Carrying every decision, milestone, and setback alone takes a quiet toll that calls for genuine community care.',
  },
  {
    num: '08',
    title: 'Limited Support Services',
    text: 'Too many mothers navigate complex systems with scarce mentorship, guidance, or accessible community assistance.',
  },
];

const MISSION_PILLARS = [
  {
    num: '01',
    title: 'Dignity',
    text: 'Honouring every single mother as a person of strength, worth, and agency — never reducing her story to hardship alone.',
  },
  {
    num: '02',
    title: 'Empowerment',
    text: 'Championing pathways toward self-reliance, confidence, livelihood readiness, and lasting family resilience.',
  },
  {
    num: '03',
    title: 'Education',
    text: 'Advocating for learning, literacy, and vocational opportunities that open doors for both mothers and their children.',
  },
  {
    num: '04',
    title: 'Support',
    text: 'Encouraging practical networks of community care, listening spaces, and respectful encouragement.',
  },
  {
    num: '05',
    title: 'Advocacy',
    text: 'Raising global awareness through storytelling, dialogue, and creative campaigning so mothers are seen and heard.',
  },
  {
    num: '06',
    title: 'Solidarity',
    text: 'Uniting compassionate individuals and institutions across borders around a shared commitment to families.',
  },
];

const EMPOWERMENT_PATHWAYS = [
  {
    title: 'Economic Empowerment',
    text: 'Promoting fair livelihood opportunities and community initiatives that strengthen household stability.',
  },
  {
    title: 'Entrepreneurship',
    text: 'Encouraging small-business knowledge and dignified micro-enterprise growth led by mothers.',
  },
  {
    title: 'Vocational Training',
    text: 'Advocating for hands-on skills development aligned with local and digital economic opportunities.',
  },
  {
    title: 'Educational Opportunities',
    text: 'Highlighting pathways back into formal schooling, certification, and lifelong learning.',
  },
  {
    title: 'Mentorship',
    text: 'Connecting mothers with experienced mentors who offer guidance, encouragement, and perspective.',
  },
  {
    title: 'Community Support',
    text: 'Strengthening compassionate circles where mothers can share wisdom without fear of judgement.',
  },
  {
    title: 'Children’s Wellbeing',
    text: 'Recognising that when a mother is supported and encouraged, her children’s future grows brighter.',
  },
  {
    title: 'Financial Independence',
    text: 'Building awareness and literacy toward long-term resilience and self-determined family futures.',
  },
];

const PARTICIPANT_GROUPS = [
  'Individuals',
  'Communities',
  'Businesses',
  'Churches & Faith Groups',
  'NGOs',
  'Foundations',
  'Educational Institutions',
  'Media & Creative Voices',
];

const INVOLVEMENT_ROLES = [
  'Supporter',
  'Volunteer',
  'Advocate',
  'Mentor',
  'Corporate Partner',
  'Community Partner',
  'Donor / Sponsor',
];

export default function App() {
  const [siteData, setSiteData] = useState<PublicSitePayload | null>(null);
  const [loadError, setLoadError] = useState('');
  const [legalMode, setLegalMode] = useState<'privacy' | 'terms' | null>(null);
  const [adminOpen, setAdminOpen] = useState(
    () => typeof window !== 'undefined' && window.location.hash === '#admin',
  );
  const [selectedInterest, setSelectedInterest] = useState<string>('Supporter');

  const loadSite = useCallback(async () => {
    try {
      const payload = await fetchPublicSite();
      setSiteData(payload);
      setLoadError('');
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load website content.');
    }
  }, []);

  useEffect(() => {
    void loadSite();
  }, [loadSite]);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#admin') setAdminOpen(true);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleInterestJump = (interest: string) => {
    setSelectedInterest(interest);
    scrollTo('contact');
  };

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF8F4] px-6 text-center text-[#171614]">
        <h1 className="font-editorial text-4xl font-medium">Plights of a Single Mom Worldwide</h1>
        <p className="mt-3 max-w-md text-sm text-[#615B50]">{loadError}</p>
        <button
          type="button"
          onClick={() => void loadSite()}
          className="mt-6 rounded-full bg-[#0F0F0D] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF8F4]"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!siteData) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0F0F0D] text-[#FAF8F4]">
        <Loader2 className="h-7 w-7 animate-spin text-[#C8921A]" />
        <p className="mt-4 text-xs tracking-[0.2em] uppercase text-[#E4DCCB]/70">
          Plights of a Single Mom Worldwide
        </p>
      </div>
    );
  }

  const { mediaSlots, gallery, song, content } = siteData;

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#171614]">
      <Navbar logoMono={mediaSlots.logo_monochrome} orgName={content.organizationName} />

      <main>
        {/* SECTION 1 — CINEMATIC HERO */}
        <ParallaxBackdrop
          id="home"
          slot={mediaSlots.hero_bg}
          speed={0.28}
          maxOffset={96}
          slowZoom
          className="flex min-h-[100dvh] items-center"
          overlayClassName="bg-gradient-to-b from-[#0F0F0D]/80 via-[#0F0F0D]/55 to-[#0F0F0D]/90"
        >
          <div className="page-shell landscape-hero-pad flex min-h-[100dvh] flex-col justify-center pt-22 pb-10 sm:pt-28 sm:pb-16 lg:pt-32">
            <div className="max-w-4xl 2xl:max-w-5xl">
              {/* Official Logo Lockup */}
              <div className="hero-fade-1 landscape-hero-logo-row flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-5">
                <div className="landscape-hero-logo flex h-15 w-15 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#F2EDE3] p-1.5 ring-1 ring-[#C8921A]/50 shadow-2xl sm:h-22 sm:w-22 2xl:h-26 2xl:w-26">
                  <img
                    src={mediaSlots.logo_primary.url}
                    alt={mediaSlots.logo_primary.alt || content.organizationName}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain mix-blend-multiply"
                  />
                </div>
                <div>
                  <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#E0B34C] sm:text-xs sm:tracking-[0.18em]">
                    {content.organizationName}
                  </p>
                  <p className="mt-1 max-w-md text-[11px] leading-relaxed tracking-[0.05em] text-[#E4DCCB]/85 sm:text-xs sm:tracking-[0.06em]">
                    {content.tagline}
                  </p>
                </div>
              </div>

              {/* Headline */}
              <h1 className="hero-fade-2 display-hero landscape-hero-title mt-5 font-medium text-white sm:mt-9">
                {content.heroHeadline}
              </h1>

              {/* Supporting Copy */}
              <p className="hero-fade-3 lead-copy landscape-hero-copy mt-4 max-w-2xl text-[#F2EDE3]/90 sm:mt-6 2xl:max-w-3xl">
                {content.heroBody}
              </p>

              {/* Central Message */}
              <p className="hero-fade-3 landscape-hero-copy mt-4 text-[10.5px] font-semibold tracking-[0.15em] uppercase text-[#E0B34C] sm:mt-5 sm:text-xs sm:tracking-[0.18em]">
                {content.centralMessage}
              </p>

              {/* Hero CTAs */}
              <div className="hero-fade-4 mt-5 grid w-full max-w-md grid-cols-2 gap-1.5 sm:mt-8 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollTo('mission')}
                  className="inline-flex h-8.5 items-center justify-center gap-1 rounded-full bg-[#C8921A] px-2 text-[10px] font-semibold tracking-[0.01em] whitespace-nowrap text-[#0F0F0D] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#E0B34C] hover:shadow-[0_10px_24px_-8px_rgba(200,146,26,0.6)] active:translate-y-0 active:scale-[0.98] sm:h-11 sm:gap-2 sm:px-6 sm:text-[11px] sm:uppercase sm:tracking-[0.13em] lg:h-12 lg:px-7 lg:text-xs lg:tracking-[0.15em]"
                >
                  <span>Discover Our Mission</span>
                  <ArrowRight className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('get-involved')}
                  className="inline-flex h-8.5 items-center justify-center gap-1 rounded-full border border-white/40 px-2 text-[10px] font-semibold tracking-[0.01em] whitespace-nowrap text-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#E0B34C] hover:bg-white/10 active:translate-y-0 active:scale-[0.98] sm:h-11 sm:gap-2 sm:px-6 sm:text-[11px] sm:uppercase sm:tracking-[0.13em] lg:h-12 lg:px-7 lg:text-xs lg:tracking-[0.15em]"
                >
                  <span>Stand With Mothers</span>
                </button>
              </div>

              {/* Direct Involvement Quick-Action Pills */}
              <div className="hero-fade-4 mt-2 grid w-full max-w-md grid-cols-3 gap-1.5 sm:mt-4 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => handleInterestJump('Supporter')}
                  className="group inline-flex min-h-[34px] items-center justify-center gap-1 rounded-full border border-[#E0B34C]/60 bg-[#C8921A]/18 px-1.5 py-1 text-[9px] font-semibold leading-[1.12] tracking-[0.01em] text-[#FAF8F4] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#E0B34C] hover:bg-[#C8921A] hover:text-[#0F0F0D] hover:shadow-[0_8px_20px_-6px_rgba(200,146,26,0.65)] active:translate-y-0 active:scale-[0.98] sm:h-8.5 sm:min-h-0 sm:gap-2 sm:px-3.5 sm:py-0 sm:text-[10.5px] sm:uppercase sm:tracking-[0.1em] sm:whitespace-nowrap"
                >
                  <Users className="h-2.5 w-2.5 shrink-0 text-[#E0B34C] transition-all duration-300 group-hover:scale-110 group-hover:text-[#0F0F0D] sm:h-3.5 sm:w-3.5" />
                  <span className="flex flex-col text-center sm:block sm:leading-none">
                    <span>Join the</span>{' '}<span>Movement</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleInterestJump('Corporate Partner')}
                  className="group inline-flex min-h-[34px] items-center justify-center gap-1 rounded-full border border-white/35 bg-[#0F0F0D]/45 px-1.5 py-1 text-[9px] font-semibold leading-[1.12] tracking-[0.01em] text-[#F2EDE3] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#FAF8F4] hover:bg-[#FAF8F4] hover:text-[#0F0F0D] hover:shadow-[0_8px_20px_-6px_rgba(250,248,244,0.4)] active:translate-y-0 active:scale-[0.98] sm:h-8.5 sm:min-h-0 sm:gap-2 sm:px-3.5 sm:py-0 sm:text-[10.5px] sm:uppercase sm:tracking-[0.1em] sm:whitespace-nowrap"
                >
                  <Handshake className="h-2.5 w-2.5 shrink-0 text-[#E4DCCB] transition-all duration-300 group-hover:scale-110 group-hover:text-[#0F0F0D] sm:h-3.5 sm:w-3.5" />
                  <span className="flex flex-col text-center sm:block sm:leading-none">
                    <span>Become a</span>{' '}<span>Partner</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleInterestJump('Donor / Sponsor')}
                  className="group inline-flex min-h-[34px] items-center justify-center gap-1 rounded-full border border-[#3B9A66]/65 bg-[#1B5E3A]/35 px-1.5 py-1 text-[9px] font-semibold leading-[1.12] tracking-[0.01em] text-[#F2EDE3] backdrop-blur-md transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#4FB47C] hover:bg-[#1B5E3A] hover:text-[#FAF8F4] hover:shadow-[0_8px_20px_-6px_rgba(27,94,58,0.7)] active:translate-y-0 active:scale-[0.98] sm:h-8.5 sm:min-h-0 sm:gap-2 sm:px-3.5 sm:py-0 sm:text-[10.5px] sm:uppercase sm:tracking-[0.1em] sm:whitespace-nowrap"
                >
                  <Heart className="h-2.5 w-2.5 shrink-0 text-[#7AD6A2] transition-all duration-300 group-hover:scale-110 group-hover:text-white sm:h-3.5 sm:w-3.5" />
                  <span className="flex flex-col text-center sm:block sm:leading-none">
                    <span>Support</span>{' '}<span>Our Mission</span>
                  </span>
                </button>
              </div>
            </div>

            {/* Subtle Scroll Cue */}
            <button
              type="button"
              onClick={() => scrollTo('reality')}
              aria-label="Scroll to The Reality section"
              className="landscape-hero-cue mt-7 inline-flex w-fit items-center gap-2 text-[11px] tracking-[0.16em] uppercase text-[#E4DCCB]/70 transition-colors hover:text-[#E0B34C] sm:mt-12 sm:text-xs sm:tracking-[0.18em]"
            >
              <ArrowDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>Scroll to explore</span>
            </button>
          </div>
        </ParallaxBackdrop>

        {/* SECTION 2 — THE REALITY */}
        <section id="reality" className="section-pad relative bg-[#FAF8F4]">
          <div className="page-shell">
            <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14 2xl:gap-20">
              {/* Editorial Photograph */}
              <div className="lg:col-span-6">
                <Reveal className="h-full">
                  <div className="flex h-full flex-col">
                    <div className="relative aspect-[4/3] min-h-[260px] flex-1 overflow-hidden border border-[#E2D9C6] bg-[#141310] lg:aspect-auto lg:min-h-[480px] 2xl:min-h-[580px]">
                      <img
                        src={mediaSlots.reality_main.url}
                        alt={mediaSlots.reality_main.alt}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                        style={{
                          objectPosition: `${mediaSlots.reality_main.focalX}% ${mediaSlots.reality_main.focalY}%`,
                        }}
                      />
                    </div>
                    {mediaSlots.reality_main.caption && (
                      <p className="mt-3 font-editorial text-sm italic text-[#615B50]">
                        {mediaSlots.reality_main.caption}
                      </p>
                    )}
                  </div>
                </Reveal>
              </div>

              {/* Editorial Narrative */}
              <div className="flex flex-col justify-center lg:col-span-6">
                <Reveal delayMs={80}>
                  <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C6F0F]">
                    The Reality
                  </p>
                  <h2 className="display-section mt-4 font-medium text-[#171614]">
                    {content.realityHeadline}
                  </h2>
                  <p className="lead-copy mt-6 max-w-xl text-[#4C473E] 2xl:max-w-2xl">
                    {content.realityIntro}
                  </p>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#615B50]">
                    Every story carries courage and resilience. Raising awareness is never about pity—it is about honouring strength, listening carefully, and building respectful support systems.
                  </p>
                </Reveal>
              </div>
            </div>

            {/* 8 Challenges Editorial Index */}
            <div className="mt-20 border-t border-[#DED5C4] pt-12">
              <div className="grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                {REALITIES.map((item, idx) => (
                  <Reveal key={item.num} delayMs={idx * 45}>
                    <div className="border-t border-[#D6CCBA] pt-5">
                      <span className="text-xs font-medium tracking-[0.16em] text-[#9C6F0F] tabular-nums">
                        {item.num}
                      </span>
                      <h3 className="mt-2 font-editorial text-2xl font-medium text-[#171614]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#575146]">
                        {item.text}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3 — ABOUT PLIGHTS & SIX PILLARS */}
        <section id="about" className="section-pad relative bg-[#F2EDE3]">
          <div className="page-shell">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14 2xl:gap-20">
              <div className="lg:col-span-6">
                <Reveal>
                  <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C6F0F]">
                    About Plights
                  </p>
                  <h2 className="display-section mt-4 font-medium text-[#171614]">
                    {content.aboutHeadline}
                  </h2>
                  <p className="lead-copy mt-6 max-w-xl text-[#4C473E] 2xl:max-w-2xl">
                    {content.aboutIntro}
                  </p>

                  {/* Vision Statement */}
                  <div className="mt-10 border-t border-b border-[#CFC5B0] py-7">
                    <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C6F0F]">
                      Our Vision
                    </p>
                    <p className="mt-3 font-editorial text-2xl italic leading-snug text-[#171614] sm:text-3xl">
                      “{content.visionStatement}”
                    </p>
                  </div>
                </Reveal>
              </div>

              <div className="lg:col-span-6">
                <Reveal delayMs={100}>
                  <div className="overflow-hidden border border-[#DED5C4] bg-[#141310]">
                    <img
                      src={mediaSlots.about_feature.url}
                      alt={mediaSlots.about_feature.alt}
                      referrerPolicy="no-referrer"
                      className="aspect-[4/3] w-full object-cover"
                      style={{
                        objectPosition: `${mediaSlots.about_feature.focalX}% ${mediaSlots.about_feature.focalY}%`,
                      }}
                    />
                  </div>
                  {mediaSlots.about_feature.caption && (
                    <p className="mt-3 font-editorial text-sm italic text-[#615B50]">
                      {mediaSlots.about_feature.caption}
                    </p>
                  )}
                </Reveal>
              </div>
            </div>

            {/* OUR MISSION — SIX PILLARS */}
            <div id="mission" className="mt-24 scroll-mt-24 border-t border-[#D6CCBA] pt-16">
              <Reveal>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C6F0F]">
                      Our Mission
                    </p>
                    <h3 className="mt-3 font-editorial text-4xl font-medium text-[#171614] sm:text-5xl">
                      Six Guiding Pillars
                    </h3>
                  </div>
                  <p className="max-w-md text-sm leading-relaxed text-[#575146]">
                    {content.tagline}
                  </p>
                </div>
              </Reveal>

              <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {MISSION_PILLARS.map((pillar, idx) => (
                  <Reveal key={pillar.title} delayMs={idx * 55}>
                    <div className="flex h-full flex-col border border-[#DCD2BF] bg-[#FAF8F4] p-8 transition-colors duration-200 hover:border-[#C8921A]">
                      <span className="text-xs font-semibold tracking-[0.2em] text-[#9C6F0F] tabular-nums">
                        {pillar.num}
                      </span>
                      <h4 className="mt-4 font-editorial text-3xl font-medium text-[#171614]">
                        {pillar.title}
                      </h4>
                      <p className="mt-3 text-sm leading-[1.7] text-[#575146]">
                        {pillar.text}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4 — EMPOWERMENT (CINEMATIC PARALLAX) */}
        <ParallaxBackdrop
          id="empowerment"
          slot={mediaSlots.empowerment_bg}
          speed={0.22}
          maxOffset={80}
          className="section-pad text-[#FAF8F4]"
          overlayClassName="bg-gradient-to-b from-[#0F0F0D]/90 via-[#0F0F0D]/82 to-[#0F0F0D]/92"
        >
          <div className="page-shell">
            <Reveal>
              <div className="max-w-3xl 2xl:max-w-4xl">
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#E0B34C]">
                  Empowerment Pathways
                </p>
                <h2 className="display-section mt-4 font-medium text-white">
                  {content.empowermentHeadline}
                </h2>
                <p className="lead-copy mt-6 max-w-2xl text-[#E4DCCB]/90">
                  {content.empowermentIntro}
                </p>
                <p className="mt-3 text-xs tracking-[0.12em] uppercase text-[#E0B34C]/90">
                  Proposed areas of future programme development
                </p>
              </div>
            </Reveal>

            <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {EMPOWERMENT_PATHWAYS.map((pathway, idx) => (
                <Reveal key={pathway.title} delayMs={idx * 45}>
                  <div className="h-full border border-white/15 bg-[#141310]/75 p-7 backdrop-blur-sm transition-colors duration-200 hover:border-[#C8921A]/70">
                    <h3 className="font-editorial text-2xl font-medium text-white">
                      {pathway.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#E4DCCB]/80">
                      {pathway.text}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </ParallaxBackdrop>

        {/* SECTION 5 — GLOBAL MOVEMENT */}
        <section className="section-pad relative bg-[#FAF8F4]">
          <div className="page-shell">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14 2xl:gap-20">
              <div className="lg:col-span-6">
                <Reveal>
                  <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C6F0F]">
                    Global Solidarity
                  </p>
                  <h2 className="display-section mt-4 font-medium text-[#171614]">
                    {content.globalHeadline}
                  </h2>
                  <p className="lead-copy mt-6 max-w-xl text-[#4C473E] 2xl:max-w-2xl">
                    {content.globalIntro}
                  </p>

                  <div className="mt-10 border-t border-[#DED5C4] pt-7">
                    <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#615B50]">
                      We invite participation from
                    </p>
                    <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm font-medium text-[#2F2C26]">
                      {PARTICIPANT_GROUPS.map((group) => (
                        <div key={group} className="border-b border-[#EAE2D3] pb-2">
                          {group}
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              </div>

              <div className="lg:col-span-6">
                <Reveal delayMs={100}>
                  <div className="relative overflow-hidden border border-[#DED5C4] bg-[#0F0F0D]">
                    <img
                      src={mediaSlots.global_bg.url}
                      alt={mediaSlots.global_bg.alt}
                      referrerPolicy="no-referrer"
                      className="aspect-[16/11] w-full object-cover opacity-80"
                      style={{
                        objectPosition: `${mediaSlots.global_bg.focalX}% ${mediaSlots.global_bg.focalY}%`,
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0F0F0D]/90 via-[#0F0F0D]/40 to-transparent"
                    />
                    <div className="absolute inset-x-7 bottom-7 text-white">
                      <Globe2 className="h-7 w-7 text-[#E0B34C]" />
                      <p className="mt-3 font-editorial text-2xl sm:text-3xl">
                        Connecting hearts and communities across borders — without borders.
                      </p>
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 6 — PREMIUM CAROUSEL IMAGE GALLERY */}
        <GalleryCarousel
          headline={content.galleryHeadline}
          intro={content.galleryIntro}
          items={gallery}
        />

        {/* SECTION 7 — THE CAMPAIGN SONG */}
        <CampaignMusicSection
          song={song}
          artwork={mediaSlots.campaign_art}
          contactPhone={content.contactPhone}
          contactEmail={content.contactEmail}
          plightsFacebookUrl={content.socialFacebook}
          royaltyFacebookUrl={content.socialRoyaltyFacebook}
          socialXUrl={content.socialX}
        />

        {/* SECTION 8 — GET INVOLVED & CONTACT */}
        <section id="get-involved" className="section-pad relative bg-[#FAF8F4]">
          <div className="page-shell">
            <Reveal>
              <div className="border-b border-[#DED5C4] pb-8 sm:pb-10">
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#9C6F0F]">
                  Get Involved
                </p>
                <h2 className="display-section mt-4 font-medium text-[#171614]">
                  {content.getInvolvedHeadline}
                </h2>
                <p className="lead-copy mt-5 max-w-2xl text-[#4C473E]">
                  {content.getInvolvedIntro}
                </p>
              </div>
            </Reveal>

            <div
              id="contact"
              className="mt-10 grid scroll-mt-24 grid-cols-1 items-start gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12"
            >
              {/* Ways to Participate & Direct Contact (compact on mobile, editorial list on desktop) */}
              <div className="lg:col-span-5">
                <Reveal>
                  <div className="flex flex-col">
                  {/* Official Direct Contact first on mobile for instant reach */}
                  {(parsePhoneEntries(content.contactPhone).length > 0 ||
                    parseEmails(content.contactEmail).length > 0) && (
                    <div className="order-1 mb-8 border-b border-[#DED5C4] pb-6 lg:order-2 lg:mb-0 lg:mt-10 lg:border-t lg:border-b-0 lg:pt-7 lg:pb-0">
                      <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#9C6F0F]">
                        Direct Contact
                      </p>
                      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                        {parsePhoneEntries(content.contactPhone).map((phone) => (
                          <a
                            key={phone.raw}
                            href={
                              phone.isWhatsApp && phone.digits
                                ? `https://wa.me/${phone.digits}`
                                : formatTelHref(phone.number)
                            }
                            target={phone.isWhatsApp && phone.digits ? '_blank' : undefined}
                            rel={phone.isWhatsApp && phone.digits ? 'noopener noreferrer' : undefined}
                            className="flex items-start gap-2.5 text-sm text-[#171614] transition-colors hover:text-[#9C6F0F]"
                          >
                            <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9C6F0F]" />
                            <span>
                              <span className="font-semibold tabular-nums">{phone.number}</span>
                              {phone.label && (
                                <span className="block text-xs text-[#615B50]">{phone.label}</span>
                              )}
                            </span>
                          </a>
                        ))}

                        {parseEmails(content.contactEmail).map((email) => (
                          <a
                            key={email}
                            href={`mailto:${email}`}
                            className="flex items-center gap-2.5 text-sm text-[#171614] transition-colors hover:text-[#9C6F0F]"
                          >
                            <Mail className="h-4 w-4 shrink-0 text-[#9C6F0F]" />
                            <span className="break-all underline decoration-[#C8921A]/60 underline-offset-4 sm:break-normal">
                              {email}
                            </span>
                          </a>
                        ))}

                        {(isSafeExternalUrl(content.socialFacebook) ||
                          isSafeExternalUrl(content.socialRoyaltyFacebook)) && (
                          <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 sm:col-span-2 lg:col-span-1">
                            {isSafeExternalUrl(content.socialFacebook) && (
                              <a
                                href={isSafeExternalUrl(content.socialFacebook)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-semibold tracking-[0.1em] uppercase text-[#9C6F0F] underline decoration-[#C8921A]/60 underline-offset-4 transition-colors hover:text-[#171614]"
                              >
                                Plights Official Facebook →
                              </a>
                            )}
                            {isSafeExternalUrl(content.socialRoyaltyFacebook) && (
                              <a
                                href={isSafeExternalUrl(content.socialRoyaltyFacebook)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-semibold tracking-[0.1em] uppercase text-[#9C6F0F] underline decoration-[#C8921A]/60 underline-offset-4 transition-colors hover:text-[#171614]"
                              >
                                Royalty Facebook Page →
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Compact selectable role strip on mobile */}
                  <div className="order-2 lg:hidden">
                    <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#615B50]">
                      Choose Your Role
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5 sm:mt-3 sm:gap-2">
                      {INVOLVEMENT_ROLES.map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => setSelectedInterest(role)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors sm:px-3.5 sm:py-1.5 sm:text-xs ${
                            selectedInterest === role
                              ? 'border-[#0F0F0D] bg-[#0F0F0D] text-[#FAF8F4]'
                              : 'border-[#D4CAB6] bg-white text-[#2F2C26] hover:border-[#9C6F0F]'
                          }`}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Full editorial role index on desktop */}
                  <div className="hidden lg:order-1 lg:block">
                    <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#615B50]">
                      Ways to Stand With Mothers
                    </p>
                    <div className="mt-5 divide-y divide-[#E4DCCB] border-t border-b border-[#E4DCCB]">
                      {INVOLVEMENT_ROLES.map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => handleInterestJump(role)}
                          className={`flex w-full items-center justify-between py-3.5 text-left transition-colors ${
                            selectedInterest === role
                              ? 'text-[#9C6F0F]'
                              : 'text-[#171614] hover:text-[#9C6F0F]'
                          }`}
                        >
                          <span className="font-editorial text-2xl font-medium">{role}</span>
                          <ArrowRight className="h-4 w-4 opacity-70" />
                        </button>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => handleInterestJump('Supporter')}
                        className="inline-flex h-11 items-center rounded-full bg-[#0F0F0D] px-6 text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF8F4] hover:bg-[#9C6F0F]"
                      >
                        Join the Movement
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInterestJump('Corporate Partner')}
                        className="inline-flex h-11 items-center rounded-full border border-[#171614] px-6 text-xs font-semibold tracking-[0.14em] uppercase text-[#171614] hover:bg-[#171614] hover:text-[#FAF8F4]"
                      >
                        Become a Partner
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInterestJump('Donor / Sponsor')}
                        className="inline-flex h-11 items-center rounded-full border border-[#C8921A] px-6 text-xs font-semibold tracking-[0.14em] uppercase text-[#9C6F0F] hover:bg-[#C8921A] hover:text-[#0F0F0D]"
                      >
                        Support Our Mission
                      </button>
                    </div>
                  </div>
                  </div>
                </Reveal>
              </div>

              {/* Functional Enquiry Form */}
              <div className="lg:col-span-7">
                <Reveal delayMs={90}>
                  <GetInvolvedForm selectedInterest={selectedInterest} />
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 9 — FINAL CINEMATIC STATEMENT */}
        <ParallaxBackdrop
          slot={mediaSlots.final_bg}
          speed={0.25}
          maxOffset={88}
          className="py-24 text-center text-[#FAF8F4] sm:py-36 2xl:py-48"
          overlayClassName="bg-gradient-to-b from-[#0F0F0D]/80 via-[#0F0F0D]/70 to-[#0B0B09]/92"
        >
          <div className="page-shell max-w-5xl">
            <Reveal>
              <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#E0B34C]">
                {content.organizationName}
              </p>
              <h2 className="display-closing mt-6 font-medium text-white">
                {content.finalHeadline}
              </h2>
              <p className="lead-copy mx-auto mt-6 max-w-2xl text-[#F2EDE3]/90">
                {content.finalBody}
              </p>
              <p className="mt-8 font-editorial text-2xl italic text-[#E0B34C] sm:text-3xl">
                {content.finalClosing}
              </p>
            </Reveal>
          </div>
        </ParallaxBackdrop>
      </main>

      {/* SECTION 10 — PREMIUM FOOTER */}
      <Footer
        logoPrimary={mediaSlots.logo_primary}
        content={content}
        onOpenLegal={(mode) => setLegalMode(mode)}
        onOpenAdmin={() => setAdminOpen(true)}
      />

      <LegalModal
        mode={legalMode}
        orgName={content.organizationName}
        contactEmail={content.contactEmail}
        contactPhone={content.contactPhone}
        onClose={() => setLegalMode(null)}
      />

      {adminOpen && (
        <AdminDashboard
          siteData={siteData}
          onSiteDataChange={(next) => setSiteData(next)}
          onClose={() => {
            setAdminOpen(false);
            if (window.location.hash === '#admin') {
              window.history.replaceState(null, '', window.location.pathname);
            }
          }}
        />
      )}

      <FloatingShareButton
        orgName={content.organizationName}
        tagline={content.tagline}
        logoUrl={mediaSlots.logo_primary.url}
        plightsFacebookUrl={content.socialFacebook}
        royaltyFacebookUrl={content.socialRoyaltyFacebook}
        hidden={Boolean(legalMode || adminOpen)}
      />
    </div>
  );
}
