export interface ParsedPhone {
  raw: string;
  digits: string;
  number: string;
  label: string;
  isWhatsApp: boolean;
}

export function parseEmails(value: string): string[] {
  if (!value) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of value.split(/[,;\n]+/)) {
    const trimmed = part.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

export function parsePhoneEntries(value: string): ParsedPhone[] {
  if (!value) return [];
  const seen = new Set<string>();
  const result: ParsedPhone[] = [];
  for (const rawLine of value.split(/\n+/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const numMatch = line.match(/\+?[\d][\d\s-]{6,}/);
    const number = numMatch ? numMatch[0].trim() : '';
    const digits = number.replace(/\D/g, '');
    const key = digits || line.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const label = numMatch
      ? line
          .replace(numMatch[0], '')
          .replace(/^[\s–—-]+/, '')
          .trim()
      : '';
    result.push({
      raw: line,
      digits,
      number: number || line,
      label,
      isWhatsApp: /whatsapp/i.test(line),
    });
  }
  return result;
}

/** Allows only http(s) URLs in rendered external anchor tags. */
export function isSafeExternalUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

/** Formats a human-readable phone string into a clean RFC 3966 tel: URI. */
export function formatTelHref(number: string): string {
  const cleaned = number.trim().replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : '#contact';
}

