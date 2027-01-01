import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import type {
  CampaignSong,
  EnquiryStatus,
  EnquirySubmission,
  GalleryItem,
  MediaSlot,
  MediaSlotId,
  SiteContent,
} from './src/types.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Persistent local directories
const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'db.json');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Signing secret stays strictly in server memory if not provided by environment
const SESSION_SECRET = crypto.randomBytes(32);
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const revokedTokenIds = new Map<string, number>();
let sessionVersion = 1;

interface AdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

interface DatabaseSchema {
  adminCredential: AdminCredential | null;
  mediaSlots: Record<MediaSlotId, MediaSlot>;
  gallery: GalleryItem[];
  song: CampaignSong;
  content: SiteContent;
  enquiries: EnquirySubmission[];
}

const SUPPLIED_ASSETS = {
  logoColorMotto: '/assets/aistudio/PLIGHTS_LOGO-MOTTO_1_870f15bf.png',
  logoMono: '/assets/aistudio/logo_PLIGHTS_40b380ae.png',
  wallSign: '/assets/aistudio/ChatGPT_Image_Sep_21__2026__09_56_28_AM_bba4030e.png',
  streetMother: '/assets/aistudio/IMAGE_plights_fd7208b8.png',
};

const GENERATED_ASSETS = {
  heroMotherChild: '/src/assets/images/hero_mother_child_1798776044897.jpg',
  realityMarket: '/src/assets/images/reality_evening_market_1798776046037.jpg',
  empowermentWorkshop: '/src/assets/images/empowerment_workshop_1798776044736.jpg',
  globalSolidarity: '/src/assets/images/global_solidarity_1798776044870.jpg',
  campaignArt: '/src/assets/images/campaign_anthem_art_1798776045289.jpg',
  finalHorizon: '/src/assets/images/final_horizon_mother_1798776045720.jpg',
};

function nowIso(): string {
  return new Date().toISOString();
}

function createDefaultDatabase(): DatabaseSchema {
  const timestamp = nowIso();

  const mediaSlots: Record<MediaSlotId, MediaSlot> = {
    logo_primary: {
      id: 'logo_primary',
      label: 'Primary Color Emblem & Motto',
      section: 'Brand Identity & Footer',
      url: SUPPLIED_ASSETS.logoColorMotto,
      defaultUrl: SUPPLIED_ASSETS.logoColorMotto,
      title: 'Plights of a Single Mom Worldwide Emblem',
      caption: 'Official full-colour circular emblem with organisational motto.',
      alt: 'Plights of a Single Mom Worldwide circular logo with motto: Lifting Mothers, Restoring Dignity, Empowering Families, Changing Lives',
      focalX: 50,
      focalY: 50,
      zoom: 100,
      recommendedAspect: '1:1 Square (Transparent PNG preferred)',
      isUploaded: false,
      updatedAt: timestamp,
    },
    logo_monochrome: {
      id: 'logo_monochrome',
      label: 'Monochrome Emblem',
      section: 'Navigation & Editorial Marks',
      url: SUPPLIED_ASSETS.logoMono,
      defaultUrl: SUPPLIED_ASSETS.logoMono,
      title: 'Plights Monochrome Emblem',
      caption: 'High-contrast single-tone emblem for navigation and editorial marks.',
      alt: 'Plights of a Single Mom Worldwide monochrome circular emblem',
      focalX: 50,
      focalY: 50,
      zoom: 100,
      recommendedAspect: '1:1 Square PNG',
      isUploaded: false,
      updatedAt: timestamp,
    },
    hero_bg: {
      id: 'hero_bg',
      label: 'Hero Background Photograph',
      section: 'Section 1 — Cinematic Hero',
      url: GENERATED_ASSETS.heroMotherChild,
      defaultUrl: GENERATED_ASSETS.heroMotherChild,
      title: 'Strength in the Quiet Hours',
      caption: 'A mother holding her young child close at golden hour — courage, warmth, and resolve.',
      alt: 'Cinematic golden-hour portrait of a dignified African mother holding her sleeping young child close against a misty horizon',
      focalX: 68,
      focalY: 36,
      zoom: 108,
      recommendedAspect: '16:9 Landscape (min 1920px wide)',
      isUploaded: false,
      updatedAt: timestamp,
    },
    reality_main: {
      id: 'reality_main',
      label: 'The Reality Editorial Photograph',
      section: 'Section 2 — The Reality',
      url: GENERATED_ASSETS.realityMarket,
      defaultUrl: GENERATED_ASSETS.realityMarket,
      title: 'Evening Market Perseverance',
      caption: 'Working late under warm market lights to sustain a family — endurance and quiet dignity.',
      alt: 'African single mother carefully tending baskets of fresh green maize at an evening street market under warm hanging bulbs',
      focalX: 54,
      focalY: 35,
      zoom: 100,
      recommendedAspect: '4:5 Portrait or 4:3 Landscape',
      isUploaded: false,
      updatedAt: timestamp,
    },
    about_feature: {
      id: 'about_feature',
      label: 'About Section Brand Photograph',
      section: 'Section 3 — About Plights',
      url: SUPPLIED_ASSETS.wallSign,
      defaultUrl: SUPPLIED_ASSETS.wallSign,
      title: 'The Plights Emblem Illuminated',
      caption: 'The symbol of a mother nurturing growth while carrying her community.',
      alt: 'Illuminated three-dimensional wall emblem of Plights of a Single Mom Worldwide depicting a mother tending a growing plant',
      focalX: 50,
      focalY: 50,
      zoom: 100,
      recommendedAspect: '4:3 Landscape or 1:1 Square',
      isUploaded: false,
      updatedAt: timestamp,
    },
    empowerment_bg: {
      id: 'empowerment_bg',
      label: 'Empowerment Parallax Backdrop',
      section: 'Section 4 — Empowerment',
      url: GENERATED_ASSETS.empowermentWorkshop,
      defaultUrl: GENERATED_ASSETS.empowermentWorkshop,
      title: 'From Surviving to Thriving',
      caption: 'Women collaborating and learning tailoring craft inside a sunlit community workshop.',
      alt: 'African women learning tailoring and sewing skills together inside a sunlit vocational training workshop',
      focalX: 52,
      focalY: 38,
      zoom: 112,
      recommendedAspect: '16:9 Wide Landscape',
      isUploaded: false,
      updatedAt: timestamp,
    },
    global_bg: {
      id: 'global_bg',
      label: 'Global Movement Photograph',
      section: 'Section 5 — Global Movement',
      url: GENERATED_ASSETS.globalSolidarity,
      defaultUrl: GENERATED_ASSETS.globalSolidarity,
      title: 'One World, Shared Purpose',
      caption: 'Mothers from diverse backgrounds standing together in quiet international solidarity at dusk.',
      alt: 'Diverse mothers standing side by side holding hands outdoors at golden dusk in quiet solidarity',
      focalX: 50,
      focalY: 36,
      zoom: 102,
      recommendedAspect: '16:9 Wide Landscape',
      isUploaded: false,
      updatedAt: timestamp,
    },
    campaign_art: {
      id: 'campaign_art',
      label: 'Campaign Song Artwork',
      section: 'Section 7 — The Campaign Song',
      url: GENERATED_ASSETS.campaignArt,
      defaultUrl: GENERATED_ASSETS.campaignArt,
      title: 'Campaign Anthem Artwork',
      caption: 'Official cover artwork for Plights of a Single Mom Worldwide by Uncle Sam Royalty.',
      alt: 'Close-up editorial photograph of a mother’s hand warmly holding her young child’s hand illuminated by golden light',
      focalX: 50,
      focalY: 50,
      zoom: 100,
      recommendedAspect: '1:1 Square Album Cover',
      isUploaded: false,
      updatedAt: timestamp,
    },
    final_bg: {
      id: 'final_bg',
      label: 'Final Cinematic Statement Backdrop',
      section: 'Section 9 — Final Statement',
      url: GENERATED_ASSETS.finalHorizon,
      defaultUrl: GENERATED_ASSETS.finalHorizon,
      title: 'We See You. We Stand With You.',
      caption: 'A mother and child walking hand in hand toward a golden horizon.',
      alt: 'Silhouette of a mother and child walking hand in hand along an open road toward a golden sunrise horizon',
      focalX: 50,
      focalY: 56,
      zoom: 112,
      recommendedAspect: '16:9 Cinematic Landscape',
      isUploaded: false,
      updatedAt: timestamp,
    },
  };

  const gallery: GalleryItem[] = [
    {
      id: 'default-gallery-1',
      url: GENERATED_ASSETS.heroMotherChild,
      title: 'Every Mother Deserves to Rise',
      caption: 'Holding tomorrow close — quiet strength, tenderness, and determination at golden hour.',
      alt: 'Mother holding her young child close at golden hour',
      focalX: 64,
      focalY: 32,
      zoom: 100,
      order: 0,
      isDefault: true,
      createdAt: timestamp,
    },
    {
      id: 'default-gallery-2',
      url: GENERATED_ASSETS.realityMarket,
      title: 'Perseverance After Dusk',
      caption: 'Beneath warm evening bulbs, single mothers sustain their households through tireless daily enterprise.',
      alt: 'Single mother tending fresh green maize at an evening street market',
      focalX: 54,
      focalY: 34,
      zoom: 100,
      order: 1,
      isDefault: true,
      createdAt: timestamp,
    },
    {
      id: 'default-gallery-3',
      url: GENERATED_ASSETS.empowermentWorkshop,
      title: 'Skills That Build Independence',
      caption: 'Proposed pathways of mentorship, tailoring, and vocational craft opening doors for lasting resilience.',
      alt: 'Women collaborating at sewing machines in a sunlit tailoring workshop',
      focalX: 50,
      focalY: 38,
      zoom: 100,
      order: 2,
      isDefault: true,
      createdAt: timestamp,
    },
    {
      id: 'default-gallery-4',
      url: GENERATED_ASSETS.globalSolidarity,
      title: 'Solidarity Across Borders',
      caption: 'Different stories, different nations, one shared commitment to honouring mothers everywhere.',
      alt: 'Diverse women standing together at dusk holding hands in solidarity',
      focalX: 50,
      focalY: 34,
      zoom: 100,
      order: 3,
      isDefault: true,
      createdAt: timestamp,
    },
    {
      id: 'default-gallery-5',
      url: GENERATED_ASSETS.finalHorizon,
      title: 'Walking Toward Tomorrow',
      caption: 'When we lift a mother, we help build a stronger future for a child.',
      alt: 'Mother and child walking hand in hand toward a golden horizon at sunrise',
      focalX: 50,
      focalY: 56,
      zoom: 100,
      order: 4,
      isDefault: true,
      createdAt: timestamp,
    },
    {
      id: 'default-gallery-6',
      url: SUPPLIED_ASSETS.streetMother,
      title: 'From the Street Archive',
      caption: 'Documentary evening street photograph highlighting the real perseverance behind our movement.',
      alt: 'Documentary night photograph of a mother resting beside fresh maize along a busy street',
      focalX: 28,
      focalY: 42,
      zoom: 118,
      order: 5,
      isDefault: true,
      createdAt: timestamp,
    },
    {
      id: 'default-gallery-7',
      url: SUPPLIED_ASSETS.wallSign,
      title: 'The Illuminated Emblem',
      caption: 'A mother bending toward living leaves — carrying her child, her craft, and the promise of renewal.',
      alt: 'Backlit golden three-dimensional sign of the Plights of a Single Mom Worldwide emblem',
      focalX: 50,
      focalY: 50,
      zoom: 100,
      order: 6,
      isDefault: true,
      createdAt: timestamp,
    },
  ];

  const song: CampaignSong = {
    title: 'Plights of a Single Mom Worldwide',
    artist: 'Uncle Sam Royalty',
    subtitle: 'Official Campaign Anthem',
    tagline: 'We Stand With Mothers.',
    audioUrl: '',
    audioFileName: '',
    lyrics: '',
    updatedAt: timestamp,
  };

  const content: SiteContent = {
    organizationName: 'Plights of a Single Mom Worldwide',
    tagline: 'Lifting Mothers. Restoring Dignity. Empowering Families. Changing Lives.',
    centralMessage: 'No mother should have to face her struggles alone.',
    heroHeadline: 'Every Mother Deserves a Chance to Rise.',
    heroBody:
      'Behind every single mother is a story of courage, sacrifice, resilience and hope. Across the world, mothers are raising children, overcoming obstacles and fighting for a better tomorrow. Their stories matter. Their struggles deserve recognition. Their futures deserve opportunities.',
    realityHeadline: 'Behind Every Strong Mother Is a Story the World Needs to Hear.',
    realityIntro:
      'Single mothers navigate extraordinary responsibilities every single day—often with unwavering grace and too little structural support. Understanding these realities is the first step toward building compassionate, practical solidarity.',
    aboutHeadline: 'We Are Here to Make a Difference.',
    aboutIntro:
      'Plights of a Single Mom Worldwide is an initiative dedicated to raising awareness, empowering single mothers, promoting dignity and building meaningful opportunities for mothers and their children.',
    visionStatement:
      'A world where single mothers are respected, supported, empowered and given opportunities to thrive.',
    empowermentHeadline: 'From Surviving to Thriving.',
    empowermentIntro:
      'True humanitarian solidarity goes beyond awareness. Below are the proposed empowerment pathways this initiative aims to champion and develop alongside willing communities, mentors, and partners.',
    globalHeadline: 'One World. Millions of Stories. One Shared Purpose.',
    globalIntro:
      'The challenges facing single mothers transcend borders, languages, and cultures. We invite individuals, communities, businesses, churches, NGOs, foundations, and institutions everywhere to help build a future of shared dignity and support.',
    galleryHeadline: 'Our Stories. Our Faces. Our Journey.',
    galleryIntro:
      'Every photograph tells a story. Every mother represents strength, courage, resilience and hope. Discover the people and experiences behind the Plights movement.',
    getInvolvedHeadline: 'Together, We Can Change the Story.',
    getInvolvedIntro:
      'Whether you can lend your voice, your time, your mentorship, or your organisation’s collaboration, every genuine act of solidarity helps move the vision forward.',
    finalHeadline: 'When We Lift a Mother, We Help Build a Stronger Future for a Child.',
    finalBody:
      'Every act of compassion matters. Every opportunity creates hope. Every voice can make a difference.',
    finalClosing: 'We see you. We hear you. We stand with you.',
    footerDescription:
      'An international humanitarian awareness and empowerment initiative dedicated to lifting single mothers, restoring dignity, empowering families, and changing lives.',
    contactEmail: 'samryt26@gmail.com, samvolume1@gmail.com',
    contactPhone: '+260769614559 – C.E.O (WhatsApp)\n+260760930509 – C.E.O Sam Shane ROYALTY. (WhatsApp)',
    contactAddress: '',
    registrationDetails: '',
    copyrightText: `© ${new Date().getFullYear()} Plights of a Single Mom Worldwide. All rights reserved.`,
    socialInstagram: '',
    socialFacebook: 'https://www.facebook.com/share/14zEmPBTVfu/',
    socialRoyaltyFacebook: 'https://www.facebook.com/share/1Cu11tcdog/',
    socialYoutube: '',
    socialX: '',
    updatedAt: timestamp,
  };

  return {
    adminCredential: null,
    mediaSlots,
    gallery,
    song,
    content,
    enquiries: [],
  };
}

function loadDatabase(): DatabaseSchema {
  if (!fs.existsSync(DB_PATH)) {
    const fresh = createDefaultDatabase();
    saveDatabase(fresh);
    return fresh;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const defaults = createDefaultDatabase();
    const mergedContent: SiteContent = { ...defaults.content, ...(parsed.content ?? {}) };
    let migrated = false;
    if (!mergedContent.contactEmail.trim()) {
      mergedContent.contactEmail = defaults.content.contactEmail;
      migrated = true;
    }
    if (!mergedContent.contactPhone.trim()) {
      mergedContent.contactPhone = defaults.content.contactPhone;
      migrated = true;
    }
    if (!mergedContent.socialFacebook.trim()) {
      mergedContent.socialFacebook = defaults.content.socialFacebook;
      migrated = true;
    }
    if (!mergedContent.socialRoyaltyFacebook.trim()) {
      mergedContent.socialRoyaltyFacebook = defaults.content.socialRoyaltyFacebook;
      migrated = true;
    }
    const mergedSlots: Record<MediaSlotId, MediaSlot> = {
      ...defaults.mediaSlots,
      ...(parsed.mediaSlots ?? {}),
    };
    for (const slotId of Object.keys(defaults.mediaSlots) as MediaSlotId[]) {
      const existing = mergedSlots[slotId];
      const nextDefault = defaults.mediaSlots[slotId];
      if (!existing.isUploaded && existing.url !== nextDefault.defaultUrl) {
        mergedSlots[slotId] = { ...nextDefault };
        migrated = true;
      } else if (existing.defaultUrl !== nextDefault.defaultUrl) {
        mergedSlots[slotId] = { ...existing, defaultUrl: nextDefault.defaultUrl };
        migrated = true;
      }
    }

    let nextGallery = Array.isArray(parsed.gallery) ? parsed.gallery : defaults.gallery;
    const onlyLegacyDefaults =
      nextGallery.length === 3 && nextGallery.every((item) => item.isDefault === true);
    if (onlyLegacyDefaults) {
      nextGallery = defaults.gallery;
      migrated = true;
    }

    const result: DatabaseSchema = {
      adminCredential: parsed.adminCredential ?? null,
      mediaSlots: mergedSlots,
      gallery: nextGallery,
      song: { ...defaults.song, ...(parsed.song ?? {}) },
      content: mergedContent,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
    };
    if (migrated) {
      saveDatabase(result);
    }
    return result;
  } catch (err) {
    console.error('Failed to read database, backing up and reinitialising defaults:', err);
    try {
      const backupPath = `${DB_PATH}.corrupt-${Date.now()}.json`;
      if (fs.existsSync(DB_PATH)) {
        fs.copyFileSync(DB_PATH, backupPath);
      }
    } catch (backupErr) {
      console.warn('Could not back up corrupted database:', backupErr);
    }
    const fresh = createDefaultDatabase();
    saveDatabase(fresh);
    return fresh;
  }
}

function saveDatabase(db: DatabaseSchema): void {
  const tempPath = `${DB_PATH}.${process.pid}.${Date.now()}.tmp`;
  try {
    fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tempPath, DB_PATH);
  } catch (err) {
    try {
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    } catch {
      // Ignore cleanup failure
    }
    throw err;
  }
}

let db = loadDatabase();

// Security helpers
function hashPassword(password: string): AdminCredential {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash, createdAt: nowIso() };
}

function verifyPassword(password: string, credential: AdminCredential): boolean {
  const derived = crypto.scryptSync(password, credential.salt, 64);
  const stored = Buffer.from(credential.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function verifyEnvPasscode(candidate: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (!envPass) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(envPass);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function isEnvPasscodeActive(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

function needsAdminSetup(): boolean {
  return !isEnvPasscodeActive() && !db.adminCredential;
}

function createSessionToken(): string {
  const now = Date.now();
  const payload = {
    jti: crypto.randomUUID(),
    role: 'admin',
    ver: sessionVersion,
    iat: now,
    exp: now + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string | undefined): { valid: boolean; jti?: string; exp?: number } {
  if (!token) return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [encoded, sig] = parts;
  if (!encoded || !sig) return { valid: false };
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false };
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      jti?: string;
      role?: string;
      ver?: number;
      iat?: number;
      exp?: number;
    };
    if (payload.role !== 'admin' || !payload.jti || !payload.exp || !payload.iat) {
      return { valid: false };
    }
    if (Date.now() > payload.exp) return { valid: false };
    if (payload.ver !== sessionVersion) return { valid: false };
    if (revokedTokenIds.has(payload.jti)) return { valid: false };
    return { valid: true, jti: payload.jti, exp: payload.exp };
  } catch {
    return { valid: false };
  }
}

function extractBearer(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  const result = verifySessionToken(token);
  if (!result.valid) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  next();
}

// Simple rate limiter (per IP, sliding window) with automatic expiry sweeping
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateBuckets) {
    if (now > bucket.resetAt) rateBuckets.delete(key);
  }
  for (const [jti, exp] of revokedTokenIds) {
    if (now > exp) revokedTokenIds.delete(jti);
  }
}, 15 * 60 * 1000);
cleanupTimer.unref?.();

function rateLimit(keyPrefix: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please try again shortly.' });
      return;
    }
    bucket.count += 1;
    next();
  };
}

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function sanitizeSafeUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) return '';
    return trimmed.slice(0, 500);
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, 500);
    }
    return '';
  } catch {
    return '';
  }
}

function isSafeWebhookUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host === '::' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('127.') ||
      host.startsWith('169.254.') ||
      host.startsWith('fc') ||
      host.startsWith('fd') ||
      host.startsWith('fe80:') ||
      host.startsWith('::ffff:') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      /^\d+$/.test(host) ||
      /^0x[0-9a-f]+$/.test(host) ||
      host.endsWith('.internal') ||
      host.endsWith('.local')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function hasValidImageMagicBytes(filePath: string): boolean {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(16);
    const bytesRead = fs.readSync(fd, buf, 0, 16, 0);
    fs.closeSync(fd);
    if (bytesRead < 8) return false;
    // JPEG: FF D8 FF
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    ) {
      return true;
    }
    // GIF87a / GIF89a
    const head6 = buf.subarray(0, 6).toString('ascii');
    if (head6 === 'GIF87a' || head6 === 'GIF89a') return true;
    // WebP: RIFF....WEBP
    if (
      bytesRead >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return true;
    }
    // AVIF / HEIF ISO BMFF container: ....ftyp
    if (bytesRead >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp') {
      const brand = buf.subarray(8, 12).toString('ascii').toLowerCase();
      if (['avif', 'avis', 'heic', 'mif1', 'msf1'].includes(brand)) return true;
    }
    return false;
  } catch {
    return false;
  }
}

function removeUploadedFileIfLocal(fileUrl: string): void {
  if (!fileUrl || !fileUrl.startsWith('/api/uploads/')) return;
  const filename = path.basename(fileUrl.replace('/api/uploads/', ''));
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return;
  try {
    if (fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  } catch (err) {
    console.warn('Could not delete unused upload:', err);
  }
}

function isImageUrlUsedElsewhere(url: string, ignoreGalleryId?: string, ignoreSlotId?: MediaSlotId): boolean {
  if (!url.startsWith('/api/uploads/')) return true;
  for (const slot of Object.values(db.mediaSlots)) {
    if (slot.id !== ignoreSlotId && slot.url === url) return true;
  }
  for (const item of db.gallery) {
    if (item.id !== ignoreGalleryId && item.url === url) return true;
  }
  return false;
}

// Multer configuration for validated image & audio uploads
const IMAGE_EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

const AUDIO_EXT_BY_MIME: Record<string, string> = {
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/wav': '.wav',
  'audio/x-wav': '.wav',
  'audio/ogg': '.ogg',
  'audio/mp4': '.m4a',
  'audio/x-m4a': '.m4a',
  'audio/aac': '.aac',
  'audio/flac': '.flac',
  'audio/webm': '.webm',
};

const imageUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = IMAGE_EXT_BY_MIME[file.mimetype.toLowerCase()];
      if (!ext) {
        cb(new Error('Unsupported image format. Please upload JPEG, PNG, WebP, GIF, or AVIF.'), '');
        return;
      }
      cb(null, `img-${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 15 * 1024 * 1024, files: 20 },
  fileFilter: (_req, file, cb) => {
    if (IMAGE_EXT_BY_MIME[file.mimetype.toLowerCase()]) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WebP, GIF, or AVIF images are allowed.'));
    }
  },
});

const audioUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
    filename: (_req, file, cb) => {
      const ext = AUDIO_EXT_BY_MIME[file.mimetype.toLowerCase()];
      if (!ext) {
        cb(new Error('Unsupported audio format. Please upload MP3, WAV, M4A, OGG, AAC, or FLAC.'), '');
        return;
      }
      cb(null, `audio-${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: 60 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (AUDIO_EXT_BY_MIME[file.mimetype.toLowerCase()]) {
      cb(null, true);
    } else {
      cb(new Error('Only MP3, WAV, M4A, OGG, AAC, FLAC, or WebM audio files are allowed.'));
    }
  },
});

const VALID_SLOT_IDS = new Set<MediaSlotId>([
  'logo_primary',
  'logo_monochrome',
  'hero_bg',
  'reality_main',
  'about_feature',
  'empowerment_bg',
  'global_bg',
  'campaign_art',
  'final_bg',
]);

const ALLOWED_INTERESTS = new Set([
  'Supporter',
  'Volunteer',
  'Advocate',
  'Mentor',
  'Corporate Partner',
  'Community Partner',
  'Donor / Sponsor',
  'General Enquiry',
]);

const ALLOWED_STATUSES = new Set<EnquiryStatus>(['new', 'reviewed', 'responded', 'archived']);

const CONTENT_TYPE_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.flac': 'audio/flac',
  '.webm': 'audio/webm',
};

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

// Security headers suitable for iframe previews
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Serve uploaded media safely with Range support for audio scrubbing
app.get('/api/uploads/:filename', (req: Request, res: Response) => {
  const rawName = req.params.filename || '';
  if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
    res.status(400).json({ error: 'Invalid filename.' });
    return;
  }
  const resolved = path.resolve(UPLOADS_DIR, path.basename(rawName));
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  let stat: fs.Stats;
  try {
    stat = fs.statSync(resolved);
  } catch {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  if (!stat.isFile()) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }
  const ext = path.extname(resolved).toLowerCase();
  const contentType = CONTENT_TYPE_BY_EXT[ext] || 'application/octet-stream';

  res.setHeader('Content-Type', contentType);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Accept-Ranges', 'bytes');

  const range = req.headers.range;
  if (range && contentType.startsWith('audio/')) {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    if (!match) {
      res.status(416).end();
      return;
    }
    const start = match[1] ? Number.parseInt(match[1], 10) : 0;
    const end = match[2] ? Math.min(Number.parseInt(match[2], 10), stat.size - 1) : stat.size - 1;
    if (start >= stat.size || end < start || Number.isNaN(start) || Number.isNaN(end)) {
      res.status(416).end();
      return;
    }
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
    res.setHeader('Content-Length', String(end - start + 1));
    const rangeStream = fs.createReadStream(resolved, { start, end });
    rangeStream.on('error', () => {
      if (!res.headersSent) res.status(404).end();
      else res.end();
    });
    rangeStream.pipe(res);
    return;
  }

  res.setHeader('Content-Length', String(stat.size));
  const stream = fs.createReadStream(resolved);
  stream.on('error', () => {
    if (!res.headersSent) res.status(404).end();
    else res.end();
  });
  stream.pipe(res);
});

// Public site payload
app.get('/api/site', (_req: Request, res: Response) => {
  const sortedGallery = [...db.gallery].sort((a, b) => a.order - b.order);
  const webhookRaw = process.env.ENQUIRY_WEBHOOK_URL?.trim() || '';
  res.json({
    mediaSlots: db.mediaSlots,
    gallery: sortedGallery,
    song: db.song,
    content: db.content,
    emailNotificationsConfigured: Boolean(webhookRaw && isSafeWebhookUrl(webhookRaw)),
  });
});

// Public enquiry submission
app.post('/api/enquiries', rateLimit('enquiry', 10, 15 * 60 * 1000), async (req: Request, res: Response) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const fullName = clampString(body.fullName, 120);
  const email = clampString(body.email, 160);
  const country = clampString(body.country, 100);
  const organisation = clampString(body.organisation, 140);
  const rawInterest = clampString(body.interest, 60);
  const interest = ALLOWED_INTERESTS.has(rawInterest) ? rawInterest : 'General Enquiry';
  const message = clampString(body.message, 2500);
  const consent = Boolean(body.consent);

  if (fullName.length < 2) {
    res.status(400).json({ error: 'Please enter your full name.' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (country.length < 2) {
    res.status(400).json({ error: 'Please enter your country.' });
    return;
  }
  if (message.length < 10) {
    res.status(400).json({ error: 'Please share a brief message (at least 10 characters).' });
    return;
  }
  if (!consent) {
    res.status(400).json({ error: 'Please confirm your consent to be contacted.' });
    return;
  }

  const refCode = `PL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const submission: EnquirySubmission = {
    id: crypto.randomUUID(),
    referenceId: refCode,
    fullName,
    email,
    country,
    organisation,
    interest,
    message,
    consent: true,
    status: 'new',
    notes: '',
    createdAt: nowIso(),
  };

  db.enquiries.unshift(submission);
  saveDatabase(db);

  // Optional webhook notification (SSRF guarded)
  let notified = false;
  const webhookRaw = process.env.ENQUIRY_WEBHOOK_URL?.trim();
  if (webhookRaw && isSafeWebhookUrl(webhookRaw)) {
    try {
      const hookRes = await fetch(webhookRaw, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'plights_new_enquiry',
          referenceId: submission.referenceId,
          fullName: submission.fullName,
          email: submission.email,
          country: submission.country,
          organisation: submission.organisation,
          interest: submission.interest,
          message: submission.message,
          createdAt: submission.createdAt,
        }),
        signal: AbortSignal.timeout(5000),
        redirect: 'manual',
      });
      notified = hookRes.ok;
    } catch {
      notified = false;
    }
  }

  res.status(201).json({
    ok: true,
    referenceId: submission.referenceId,
    notificationSent: notified,
    createdAt: submission.createdAt,
  });
});

// Auth status & session routes
app.get('/api/auth/status', (req: Request, res: Response) => {
  const token = extractBearer(req);
  const check = verifySessionToken(token);
  res.json({
    authenticated: check.valid,
    needsSetup: needsAdminSetup(),
    envPasscodeActive: isEnvPasscodeActive(),
  });
});

app.post('/api/auth/setup', rateLimit('auth-setup', 10, 15 * 60 * 1000), (req: Request, res: Response) => {
  if (!needsAdminSetup()) {
    res.status(403).json({ error: 'Administrator password is already configured.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Please choose a strong password (8 to 128 characters).' });
    return;
  }
  db.adminCredential = hashPassword(password);
  saveDatabase(db);
  const token = createSessionToken();
  res.status(201).json({ token, authenticated: true });
});

app.post('/api/auth/login', rateLimit('auth-login', 12, 15 * 60 * 1000), (req: Request, res: Response) => {
  if (needsAdminSetup()) {
    res.status(409).json({ error: 'Please complete first-run administrator setup first.' });
    return;
  }
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    res.status(400).json({ error: 'Please enter the administrator password.' });
    return;
  }

  let valid = false;
  if (isEnvPasscodeActive()) {
    valid = verifyEnvPasscode(password);
  } else if (db.adminCredential) {
    valid = verifyPassword(password, db.adminCredential);
  }

  if (!valid) {
    res.status(401).json({ error: 'Incorrect administrator password.' });
    return;
  }

  const token = createSessionToken();
  res.json({ token, authenticated: true });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  const token = extractBearer(req);
  const result = verifySessionToken(token);
  if (result.valid && result.jti) {
    revokedTokenIds.set(result.jti, result.exp ?? Date.now() + SESSION_TTL_MS);
  }
  res.json({ ok: true });
});

// Admin: upload/replace a specific website image slot
app.post(
  '/api/admin/media-slots/:slotId/upload',
  requireAdmin,
  (req: Request, res: Response, next: NextFunction) => {
    imageUpload.single('file')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Upload failed.' });
        return;
      }
      next();
    });
  },
  (req: Request, res: Response) => {
    const slotId = req.params.slotId as MediaSlotId;
    if (!VALID_SLOT_IDS.has(slotId)) {
      if (req.file) removeUploadedFileIfLocal(`/api/uploads/${req.file.filename}`);
      res.status(400).json({ error: 'Unknown media slot.' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'No image file received.' });
      return;
    }
    if (!hasValidImageMagicBytes(req.file.path)) {
      removeUploadedFileIfLocal(`/api/uploads/${req.file.filename}`);
      res.status(400).json({ error: 'The uploaded file does not appear to be a valid image.' });
      return;
    }
    const existing = db.mediaSlots[slotId];
    const previousUrl = existing.url;
    const newUrl = `/api/uploads/${req.file.filename}`;

    existing.url = newUrl;
    existing.isUploaded = true;
    existing.updatedAt = nowIso();
    saveDatabase(db);

    if (previousUrl !== newUrl && !isImageUrlUsedElsewhere(previousUrl, undefined, slotId)) {
      removeUploadedFileIfLocal(previousUrl);
    }

    res.json({ slot: existing });
  },
);

// Admin: update image slot metadata (title, caption, alt, focal point, zoom)
app.put('/api/admin/media-slots/:slotId', requireAdmin, (req: Request, res: Response) => {
  const slotId = req.params.slotId as MediaSlotId;
  if (!VALID_SLOT_IDS.has(slotId)) {
    res.status(400).json({ error: 'Unknown media slot.' });
    return;
  }
  const slot = db.mediaSlots[slotId];
  slot.title = clampString(req.body?.title ?? slot.title, 140);
  slot.caption = clampString(req.body?.caption ?? slot.caption, 400);
  slot.alt = clampString(req.body?.alt ?? slot.alt, 300);
  slot.focalX = clampNumber(req.body?.focalX, 0, 100, slot.focalX);
  slot.focalY = clampNumber(req.body?.focalY, 0, 100, slot.focalY);
  slot.zoom = clampNumber(req.body?.zoom, 100, 160, slot.zoom);
  slot.updatedAt = nowIso();
  saveDatabase(db);
  res.json({ slot });
});

// Admin: reset image slot to supplied default
app.post('/api/admin/media-slots/:slotId/reset', requireAdmin, (req: Request, res: Response) => {
  const slotId = req.params.slotId as MediaSlotId;
  if (!VALID_SLOT_IDS.has(slotId)) {
    res.status(400).json({ error: 'Unknown media slot.' });
    return;
  }
  const slot = db.mediaSlots[slotId];
  const previousUrl = slot.url;
  slot.url = slot.defaultUrl;
  slot.isUploaded = false;
  slot.focalX = 50;
  slot.focalY = 50;
  slot.zoom = 100;
  slot.updatedAt = nowIso();
  saveDatabase(db);

  if (previousUrl !== slot.defaultUrl && !isImageUrlUsedElsewhere(previousUrl, undefined, slotId)) {
    removeUploadedFileIfLocal(previousUrl);
  }
  res.json({ slot });
});

// Admin: upload multiple gallery images at once
app.post(
  '/api/admin/gallery/upload',
  requireAdmin,
  (req: Request, res: Response, next: NextFunction) => {
    imageUpload.array('files', 20)(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Upload failed.' });
        return;
      }
      next();
    });
  },
  (req: Request, res: Response) => {
    const rawFiles = (req.files as Express.Multer.File[] | undefined) ?? [];
    const files: Express.Multer.File[] = [];
    for (const file of rawFiles) {
      if (hasValidImageMagicBytes(file.path)) {
        files.push(file);
      } else {
        removeUploadedFileIfLocal(`/api/uploads/${file.filename}`);
      }
    }
    if (files.length === 0) {
      res.status(400).json({ error: 'Please select at least one valid image file to upload.' });
      return;
    }

    const baseTitle = clampString(req.body?.title, 120);
    const baseCaption = clampString(req.body?.caption, 400);
    const baseAlt = clampString(req.body?.alt, 300);

    const maxOrder = db.gallery.reduce((max, item) => Math.max(max, item.order), -1);
    const added: GalleryItem[] = files.map((file, idx) => {
      const cleanName = path
        .basename(file.originalname, path.extname(file.originalname))
        .replace(/[_-]+/g, ' ')
        .trim()
        .slice(0, 100);
      const title =
        baseTitle && files.length === 1
          ? baseTitle
          : cleanName
            ? cleanName.charAt(0).toUpperCase() + cleanName.slice(1)
            : `Campaign Photograph ${maxOrder + idx + 2}`;
      return {
        id: crypto.randomUUID(),
        url: `/api/uploads/${file.filename}`,
        title,
        caption: baseCaption,
        alt: baseAlt || title,
        focalX: 50,
        focalY: 50,
        zoom: 100,
        order: maxOrder + 1 + idx,
        isDefault: false,
        createdAt: nowIso(),
      };
    });

    db.gallery.push(...added);
    saveDatabase(db);
    res.status(201).json({
      added,
      gallery: [...db.gallery].sort((a, b) => a.order - b.order),
    });
  },
);

// Admin: replace an existing gallery image file
app.post(
  '/api/admin/gallery/:id/replace',
  requireAdmin,
  (req: Request, res: Response, next: NextFunction) => {
    imageUpload.single('file')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Upload failed.' });
        return;
      }
      next();
    });
  },
  (req: Request, res: Response) => {
    const item = db.gallery.find((g) => g.id === req.params.id);
    if (!item) {
      if (req.file) removeUploadedFileIfLocal(`/api/uploads/${req.file.filename}`);
      res.status(404).json({ error: 'Gallery item not found.' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'No replacement image received.' });
      return;
    }
    if (!hasValidImageMagicBytes(req.file.path)) {
      removeUploadedFileIfLocal(`/api/uploads/${req.file.filename}`);
      res.status(400).json({ error: 'The uploaded file does not appear to be a valid image.' });
      return;
    }
    const previousUrl = item.url;
    item.url = `/api/uploads/${req.file.filename}`;
    item.isDefault = false;
    saveDatabase(db);

    if (!isImageUrlUsedElsewhere(previousUrl, item.id)) {
      removeUploadedFileIfLocal(previousUrl);
    }

    res.json({ item, gallery: [...db.gallery].sort((a, b) => a.order - b.order) });
  },
);

// Admin: update gallery item caption/title/alt/focal point
app.put('/api/admin/gallery/:id', requireAdmin, (req: Request, res: Response) => {
  const item = db.gallery.find((g) => g.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Gallery item not found.' });
    return;
  }
  item.title = clampString(req.body?.title ?? item.title, 140);
  item.caption = clampString(req.body?.caption ?? item.caption, 400);
  item.alt = clampString(req.body?.alt ?? item.alt, 300);
  item.focalX = clampNumber(req.body?.focalX, 0, 100, item.focalX);
  item.focalY = clampNumber(req.body?.focalY, 0, 100, item.focalY);
  item.zoom = clampNumber(req.body?.zoom, 100, 160, item.zoom ?? 100);
  saveDatabase(db);
  res.json({ item, gallery: [...db.gallery].sort((a, b) => a.order - b.order) });
});

// Admin: reorder gallery images (drag-and-drop)
app.post('/api/admin/gallery/reorder', requireAdmin, (req: Request, res: Response) => {
  const orderedIds = Array.isArray(req.body?.orderedIds)
    ? (req.body.orderedIds as unknown[]).filter((id): id is string => typeof id === 'string')
    : [];
  if (orderedIds.length === 0) {
    res.status(400).json({ error: 'No ordering provided.' });
    return;
  }
  const indexMap = new Map<string, number>();
  orderedIds.forEach((id, idx) => indexMap.set(id, idx));

  const fallbackStart = orderedIds.length;
  db.gallery.forEach((item, idx) => {
    item.order = indexMap.has(item.id) ? indexMap.get(item.id)! : fallbackStart + idx;
  });
  db.gallery.sort((a, b) => a.order - b.order);
  db.gallery.forEach((item, idx) => {
    item.order = idx;
  });
  saveDatabase(db);
  res.json({ gallery: db.gallery });
});

// Admin: delete gallery image
app.delete('/api/admin/gallery/:id', requireAdmin, (req: Request, res: Response) => {
  const idx = db.gallery.findIndex((g) => g.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Gallery item not found.' });
    return;
  }
  const [removed] = db.gallery.splice(idx, 1);
  db.gallery.sort((a, b) => a.order - b.order);
  db.gallery.forEach((item, i) => {
    item.order = i;
  });
  saveDatabase(db);

  if (removed && !isImageUrlUsedElsewhere(removed.url, removed.id)) {
    removeUploadedFileIfLocal(removed.url);
  }
  res.json({ gallery: db.gallery });
});

// Admin: campaign song metadata & lyrics
app.put('/api/admin/song', requireAdmin, (req: Request, res: Response) => {
  db.song.title = clampString(req.body?.title ?? db.song.title, 160);
  db.song.artist = clampString(req.body?.artist ?? db.song.artist, 120);
  db.song.subtitle = clampString(req.body?.subtitle ?? db.song.subtitle, 160);
  db.song.tagline = clampString(req.body?.tagline ?? db.song.tagline, 160);
  db.song.lyrics = typeof req.body?.lyrics === 'string' ? req.body.lyrics.slice(0, 20000) : db.song.lyrics;
  db.song.updatedAt = nowIso();
  saveDatabase(db);
  res.json({ song: db.song });
});

// Admin: upload master campaign audio recording
app.post(
  '/api/admin/song/audio',
  requireAdmin,
  (req: Request, res: Response, next: NextFunction) => {
    audioUpload.single('file')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err instanceof Error ? err.message : 'Audio upload failed.' });
        return;
      }
      next();
    });
  },
  (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: 'No audio file received.' });
      return;
    }
    const previousUrl = db.song.audioUrl;
    db.song.audioUrl = `/api/uploads/${req.file.filename}`;
    db.song.audioFileName = path.basename(req.file.originalname).slice(0, 180);
    db.song.updatedAt = nowIso();
    saveDatabase(db);

    if (previousUrl && previousUrl !== db.song.audioUrl) {
      removeUploadedFileIfLocal(previousUrl);
    }
    res.json({ song: db.song });
  },
);

app.delete('/api/admin/song/audio', requireAdmin, (_req: Request, res: Response) => {
  const previousUrl = db.song.audioUrl;
  db.song.audioUrl = '';
  db.song.audioFileName = '';
  db.song.updatedAt = nowIso();
  saveDatabase(db);
  if (previousUrl) removeUploadedFileIfLocal(previousUrl);
  res.json({ song: db.song });
});

// Admin: update editable site content & contact/social links
app.put('/api/admin/content', requireAdmin, (req: Request, res: Response) => {
  const body = req.body ?? {};
  const textFields: Array<[keyof SiteContent, number]> = [
    ['organizationName', 140],
    ['tagline', 220],
    ['centralMessage', 220],
    ['heroHeadline', 200],
    ['heroBody', 900],
    ['realityHeadline', 200],
    ['realityIntro', 700],
    ['aboutHeadline', 200],
    ['aboutIntro', 900],
    ['visionStatement', 500],
    ['empowermentHeadline', 200],
    ['empowermentIntro', 700],
    ['globalHeadline', 200],
    ['globalIntro', 700],
    ['galleryHeadline', 200],
    ['galleryIntro', 700],
    ['getInvolvedHeadline', 200],
    ['getInvolvedIntro', 700],
    ['finalHeadline', 240],
    ['finalBody', 600],
    ['finalClosing', 200],
    ['footerDescription', 500],
    ['contactEmail', 240],
    ['contactPhone', 320],
    ['contactAddress', 240],
    ['registrationDetails', 240],
    ['copyrightText', 200],
  ];

  for (const [key, maxLen] of textFields) {
    if (typeof body[key] === 'string') {
      db.content[key] = clampString(body[key], maxLen);
    }
  }

  const urlFields: Array<keyof SiteContent> = [
    'socialInstagram',
    'socialFacebook',
    'socialRoyaltyFacebook',
    'socialYoutube',
    'socialX',
  ];
  for (const key of urlFields) {
    if (typeof body[key] === 'string') {
      db.content[key] = sanitizeSafeUrl(body[key]);
    }
  }

  db.content.updatedAt = nowIso();
  saveDatabase(db);
  res.json({ content: db.content });
});

// Admin: manage enquiries
app.get('/api/admin/enquiries', requireAdmin, (_req: Request, res: Response) => {
  res.json({ enquiries: db.enquiries });
});

app.patch('/api/admin/enquiries/:id', requireAdmin, (req: Request, res: Response) => {
  const enquiry = db.enquiries.find((e) => e.id === req.params.id);
  if (!enquiry) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  if (typeof req.body?.status === 'string' && ALLOWED_STATUSES.has(req.body.status as EnquiryStatus)) {
    enquiry.status = req.body.status as EnquiryStatus;
  }
  if (typeof req.body?.notes === 'string') {
    enquiry.notes = clampString(req.body.notes, 1000);
  }
  saveDatabase(db);
  res.json({ enquiry });
});

app.delete('/api/admin/enquiries/:id', requireAdmin, (req: Request, res: Response) => {
  const idx = db.enquiries.findIndex((e) => e.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  db.enquiries.splice(idx, 1);
  saveDatabase(db);
  res.json({ ok: true });
});

// Admin: change password (when using local scrypt credential)
app.post('/api/admin/change-password', requireAdmin, (req: Request, res: Response) => {
  if (isEnvPasscodeActive()) {
    res.status(400).json({
      error: 'Administrator password is managed via the ADMIN_PASSCODE environment secret.',
    });
    return;
  }
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  if (!db.adminCredential || !verifyPassword(currentPassword, db.adminCredential)) {
    res.status(401).json({ error: 'Current password is incorrect.' });
    return;
  }
  if (newPassword.length < 8 || newPassword.length > 128) {
    res.status(400).json({ error: 'New password must be 8 to 128 characters long.' });
    return;
  }
  db.adminCredential = hashPassword(newPassword);
  saveDatabase(db);
  sessionVersion += 1;
  const nextToken = createSessionToken();
  res.json({ ok: true, token: nextToken });
});

// Unknown /api routes return JSON 404
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// Global error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Plights of a Single Mom Worldwide server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
