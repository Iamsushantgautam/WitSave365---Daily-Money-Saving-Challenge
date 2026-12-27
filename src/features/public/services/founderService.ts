import { ENV } from '@/config/env';

export interface FounderAdditionalSocialLink {
  label: string;
  url: string;
  platform?: string;
}

export interface FounderApiProfile {
  fullName: string;
  role: string;
  tagline: string;
  shortBio: string;
  about: string;
  experienceSummary: string;
  photoUrl: string;
  cvUrl: string;
  cvDownloadUrl: string;
  socialLinks: {
    linkedin?: string;
    github?: string;
    instagram?: string;
    additional: FounderAdditionalSocialLink[];
  };
  websites: {
    portfolio?: string;
    superProfile?: string;
  };
}

export interface FounderApiTool {
  id: string;
  name: string;
  subtitle?: string;
  description: string;
  techStack?: string[];
  iconUrl?: string;
  liveUrl?: string;
  repoUrl?: string;
  order?: number;
}

export interface FounderApiExtension {
  id: string;
  name: string;
  subtitle?: string;
  description: string;
  iconUrl?: string;
  storeUrl?: string;
  repoUrl?: string;
  order?: number;
}

export interface FounderSocialLink {
  key: string;
  label: string;
  url: string;
}

export interface FounderPageApiData {
  profile: FounderApiProfile;
  visibility: {
    tools: boolean;
    extensions: boolean;
  };
  tools: FounderApiTool[];
  extensions: FounderApiExtension[];
}

interface FounderApiResponse {
  ok?: boolean;
  data?: Partial<FounderPageApiData>;
}

let cachedFounderData: FounderPageApiData | null = null;
let inflightFounderRequest: Promise<FounderPageApiData | null> | null = null;

function normalizeUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '';
}

function detectSocialPlatform(text: string, url: string): string {
  const lowerText = text.trim().toLowerCase();
  const lowerUrl = url.toLowerCase();
  const value = `${lowerText} ${lowerUrl}`;

  if (lowerUrl.includes('github.com') || lowerText === 'github') return 'github';
  if (lowerUrl.includes('linkedin.com') || lowerText.includes('linkedin')) return 'linkedin';
  if (lowerUrl.includes('instagram.com') || lowerText.includes('instagram')) return 'instagram';
  if (
    lowerUrl.includes('youtube.com') ||
    lowerUrl.includes('youtu.be') ||
    lowerText.includes('youtube')
  ) {
    return 'youtube';
  }
  if (lowerUrl.includes('x.com') || /\bx\b/.test(lowerText)) return 'x';
  if (lowerUrl.includes('twitter.com') || lowerText.includes('twitter')) return 'twitter';
  if (
    lowerUrl.includes('threads.net') ||
    lowerUrl.includes('threads.com') ||
    lowerText.includes('thread')
  ) {
    return 'threads';
  }
  if (
    lowerUrl.includes('pinterest.') ||
    lowerUrl.includes('pin.it') ||
    lowerText.includes('pinterest')
  ) {
    return 'pinterest';
  }
  if (lowerUrl.includes('viber.com') || lowerText.includes('viber')) return 'viber';
  if (
    lowerUrl.includes('facebook.com') ||
    lowerUrl.includes('fb.com') ||
    lowerText.includes('facebook')
  ) {
    return 'facebook';
  }
  if (lowerUrl.includes('t.me') || lowerText.includes('telegram')) return 'telegram';
  if (
    lowerUrl.includes('wa.me') ||
    lowerUrl.includes('whatsapp.com') ||
    lowerText.includes('whatsapp')
  ) {
    return 'whatsapp';
  }
  if (
    lowerUrl.includes('discord.gg') ||
    lowerUrl.includes('discord.com') ||
    lowerText.includes('discord')
  ) {
    return 'discord';
  }
  if (lowerUrl.includes('reddit.com') || lowerText.includes('reddit')) return 'reddit';
  if (lowerUrl.includes('snapchat.com') || lowerText.includes('snapchat')) return 'snapchat';
  if (lowerUrl.includes('tiktok.com') || lowerText.includes('tiktok')) return 'tiktok';
  if (value.includes('medium.com') || lowerText.includes('medium')) return 'medium';
  if (lowerUrl.includes('dribbble.com') || lowerText.includes('dribbble')) return 'dribbble';
  if (lowerUrl.includes('behance.net') || lowerText.includes('behance')) return 'behance';
  return 'website';
}

function labelFromUrl(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^(www|invite)\./i, '');
    const base = host.split('.')[0] || 'Link';
    const lower = base.toLowerCase();
    if (lower === 'x') return 'X';
    if (lower === 'twitter') return 'Twitter';
    if (lower === 'youtu' || lower === 'youtube') return 'YouTube';
    if (lower === 't' || lower === 'telegram') return 'Telegram';
    if (lower === 'wa' || lower === 'whatsapp') return 'WhatsApp';
    if (lower === 'pin' || lower === 'pinterest') return 'Pinterest';
    if (lower === 'fb' || lower === 'facebook') return 'Facebook';
    if (lower === 'viber') return 'Viber';
    if (lower === 'threads') return 'Threads';
    if (lower === 'tiktok') return 'TikTok';
    if (lower === 'github') return 'GitHub';
    if (lower === 'linkedin') return 'LinkedIn';
    if (lower === 'instagram') return 'Instagram';
    if (lower === 'discord') return 'Discord';
    if (lower === 'reddit') return 'Reddit';
    if (lower === 'snapchat') return 'Snapchat';
    if (lower === 'dribbble') return 'Dribbble';
    if (lower === 'behance') return 'Behance';
    return base.charAt(0).toUpperCase() + base.slice(1);
  } catch {
    return 'Link';
  }
}

function normalizeAdditionalSocialLinks(raw: unknown): FounderAdditionalSocialLink[] {
  if (!Array.isArray(raw)) return [];
  const out: FounderAdditionalSocialLink[] = [];

  for (const entry of raw) {
    if (typeof entry === 'string') {
      const url = normalizeUrl(entry);
      if (!url) continue;
      out.push({
        label: labelFromUrl(url),
        url,
        platform: detectSocialPlatform('', url),
      });
      continue;
    }

    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const rawUrl =
      typeof obj.url === 'string'
        ? obj.url
        : typeof obj.href === 'string'
          ? obj.href
          : typeof obj.link === 'string'
            ? obj.link
            : '';
    const url = normalizeUrl(rawUrl);
    if (!url) continue;

    const rawLabel =
      typeof obj.label === 'string'
        ? obj.label
        : typeof obj.name === 'string'
          ? obj.name
          : typeof obj.title === 'string'
            ? obj.title
            : typeof obj.platform === 'string'
              ? obj.platform
              : '';
    const trimmedLabel = rawLabel.trim();
    const rawPlatform = typeof obj.platform === 'string' ? obj.platform.trim() : '';

    out.push({
      label: trimmedLabel || labelFromUrl(url),
      url,
      platform: detectSocialPlatform(rawPlatform || trimmedLabel, url),
    });
  }

  return out;
}

function normalizeDedupeKey(url: string): string {
  return url.trim().replace(/\/+$/, '').toLowerCase();
}

export function getCachedFounderPageData(): FounderPageApiData | null {
  return cachedFounderData;
}

export function buildSocialLinksFromProfile(
  profile?: FounderApiProfile | null
): FounderSocialLink[] {
  if (!profile) return [];
  const result: FounderSocialLink[] = [];
  const seenUrls = new Set<string>();

  const pushUnique = (key: string, label: string, url?: string) => {
    if (!url) return;
    const normalized = normalizeDedupeKey(url);
    if (seenUrls.has(normalized)) return;
    seenUrls.add(normalized);
    result.push({ key, label, url });
  };

  pushUnique('portfolio', 'Portfolio', profile.websites.portfolio);
  pushUnique('superprofile', 'SuperProfile', profile.websites.superProfile);
  pushUnique('github', 'GitHub', profile.socialLinks.github);
  pushUnique('linkedin', 'LinkedIn', profile.socialLinks.linkedin);
  pushUnique('instagram', 'Instagram', profile.socialLinks.instagram);

  profile.socialLinks.additional.forEach((item, index) => {
    const key =
      item.platform && item.platform !== 'website'
        ? item.platform
        : `additional-${index}`;
    pushUnique(key, item.label, item.url);
  });

  return result;
}

export async function fetchFounderPageData(
  options?: { force?: boolean }
): Promise<FounderPageApiData | null> {
  const endpoint = ENV.founderApiUrl;
  if (!endpoint) return null;

  if (!options?.force && cachedFounderData) {
    return cachedFounderData;
  }

  if (!options?.force && inflightFounderRequest) {
    return inflightFounderRequest;
  }

  const request = (async () => {
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Unable to load founder profile (${response.status}).`);
    }

    const json = (await response.json()) as FounderApiResponse;
    if (!json.ok || !json.data?.profile) {
      throw new Error('Unexpected founder API response format.');
    }

    const p = json.data.profile;
    const tools = Array.isArray(json.data.tools)
      ? [...json.data.tools]
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((t) => ({
            ...t,
            iconUrl: normalizeUrl(t.iconUrl),
            liveUrl: normalizeUrl(t.liveUrl),
            repoUrl: normalizeUrl(t.repoUrl),
          }))
      : [];

    const extensions = Array.isArray(json.data.extensions)
      ? [...json.data.extensions]
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((e) => ({
            ...e,
            iconUrl: normalizeUrl(e.iconUrl),
            storeUrl: normalizeUrl(e.storeUrl),
            repoUrl: normalizeUrl(e.repoUrl),
          }))
      : [];

    const rawSocial = (p.socialLinks ?? {}) as Record<string, unknown>;
    const data: FounderPageApiData = {
      profile: {
        fullName: (p.fullName ?? '').trim(),
        role: (p.role ?? '').replace(/\s+/g, ' ').trim(),
        tagline: (p.tagline ?? '').trim(),
        shortBio: (p.shortBio ?? '').trim(),
        about: (p.about ?? '').trim(),
        experienceSummary: (p.experienceSummary ?? '').trim(),
        photoUrl: normalizeUrl(p.photoUrl),
        cvUrl: normalizeUrl(p.cvUrl),
        cvDownloadUrl: normalizeUrl(p.cvDownloadUrl),
        socialLinks: {
          linkedin: normalizeUrl(p.socialLinks?.linkedin),
          github: normalizeUrl(p.socialLinks?.github),
          instagram: normalizeUrl(p.socialLinks?.instagram),
          additional: normalizeAdditionalSocialLinks(rawSocial.additional),
        },
        websites: {
          portfolio: normalizeUrl(p.websites?.portfolio),
          superProfile: normalizeUrl(p.websites?.superProfile),
        },
      },
      visibility: {
        tools: json.data.visibility?.tools ?? true,
        extensions: json.data.visibility?.extensions ?? true,
      },
      tools,
      extensions,
    };

    cachedFounderData = data;
    return data;
  })().finally(() => {
    inflightFounderRequest = null;
  });

  inflightFounderRequest = request;
  return request;
}
