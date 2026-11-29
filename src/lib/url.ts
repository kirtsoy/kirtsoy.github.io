/**
 * Sanitizes user-supplied URLs to prevent javascript:/data:/vbscript: XSS.
 * Allows only http:, https:, mailto:, or relative paths starting with '/'.
 */
export function sanitizeUrl(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '#';
  const trimmed = raw.trim();
  if (!trimmed) return '#';

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return trimmed;
    }
  } catch {
    return '#';
  }

  return '#';
}

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{6,20}$/;

/**
 * Extracts a safe YouTube embed URL from common YouTube link formats.
 * Returns empty string if the URL is not a valid YouTube video/embed URL.
 */
export function getSafeYouTubeEmbedUrl(url?: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    let videoId = '';

    if (host === 'youtu.be' || host === 'www.youtu.be') {
      videoId = parsed.pathname.replace(/^\//, '').split('/')[0] || '';
    } else if (
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'www.youtube-nocookie.com'
    ) {
      if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else {
        videoId = parsed.searchParams.get('v') || '';
      }
    }

    if (YOUTUBE_ID_RE.test(videoId)) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
  } catch {
    return '';
  }

  return '';
}

/**
 * Extracts a safe Spotify embed URL.
 */
export function getSafeSpotifyEmbedUrl(url?: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.hostname.toLowerCase() !== 'open.spotify.com') {
      return '';
    }
    if (parsed.pathname.startsWith('/embed/')) {
      return parsed.toString();
    }
    return `https://open.spotify.com/embed${parsed.pathname}${parsed.search}`;
  } catch {
    return '';
  }
}
