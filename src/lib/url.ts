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

const HANDLE_RE = /^[a-zA-Z0-9_.]{1,50}$/;

/**
 * Extracts a clean handle/username from either a raw handle or a social profile URL.
 */
export function sanitizeHandle(raw?: string): string {
  if (!raw || typeof raw !== 'string') return '';
  let val = raw.trim();
  if (!val) return '';

  if (val.startsWith('http://') || val.startsWith('https://')) {
    try {
      const parsed = new URL(val);
      const segments = parsed.pathname.split('/').filter(Boolean);
      val = segments[0] || '';
    } catch {
      return '';
    }
  }

  val = val.replace(/^@+/, '').split(/[?#]/)[0].trim();
  return HANDLE_RE.test(val) ? val : '';
}

const IG_SHORTCODE_RE = /^\/(p|reel|reels|tv)\/([A-Za-z0-9_-]{4,40})/;

/**
 * Converts an Instagram post/reel URL into a safe embed iframe URL.
 */
export function getSafeInstagramEmbedUrl(url?: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol !== 'https:' || (host !== 'instagram.com' && host !== 'www.instagram.com')) {
      return '';
    }
    const match = parsed.pathname.match(IG_SHORTCODE_RE);
    if (!match) return '';
    const kind = match[1] === 'reels' ? 'reel' : match[1];
    return `https://www.instagram.com/${kind}/${match[2]}/embed/`;
  } catch {
    return '';
  }
}

/**
 * Validates a Behold.so JSON feed URL.
 */
export function getSafeBeholdFeedUrl(url?: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' && parsed.hostname.toLowerCase() === 'feeds.behold.so') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}
