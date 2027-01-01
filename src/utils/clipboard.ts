import { clientEnv } from '../config/env';

/**
 * Resolves the canonical share URL, preferring `VITE_APP_URL` when configured
 * and falling back to the current browser origin + pathname.
 */
export function resolveShareUrl(hash = ''): string {
  const normalizedHash = hash ? (hash.startsWith('#') ? hash : `#${hash}`) : '';
  const configured = clientEnv.appUrl ? clientEnv.appUrl.replace(/\/+$/, '') : '';
  if (configured) {
    return `${configured}${normalizedHash}`;
  }
  if (typeof window !== 'undefined') {
    const cleanPath = window.location.pathname || '/';
    return `${window.location.origin}${cleanPath}${normalizedHash}`;
  }
  return '';
}

/**
 * Copies text to the clipboard using the async Clipboard API with a safe
 * hidden-textarea fallback for older or restricted iframe browsers.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy execCommand fallback
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', 'true');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    ta.style.pointerEvents = 'none';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
