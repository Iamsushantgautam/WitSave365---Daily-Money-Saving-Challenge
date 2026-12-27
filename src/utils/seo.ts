import { useEffect } from 'react';
import { APP_CONFIG } from '@/config/app';
import { ENV } from '@/config/env';

interface SeoOptions {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown>;
}

const ROUTE_JSONLD_ID = 'route-jsonld';

function setMetaTag(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function usePageMeta({
  title,
  description,
  path,
  image = '/og-image.png',
  noIndex = false,
  jsonLd,
}: SeoOptions) {
  useEffect(() => {
    const baseUrl = ENV.appUrl.replace(/\/$/, '');
    const fullTitle = title.includes(APP_CONFIG.name)
      ? title
      : `${title} — ${APP_CONFIG.name}`;
    document.title = fullTitle;

    const desc = description ?? APP_CONFIG.description;
    const ogImageUrl = image.startsWith('http') ? image : `${baseUrl}${image}`;

    setMetaTag('meta[name="description"]', 'name', 'description', desc);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', desc);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', desc);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);
    setMetaTag(
      'meta[name="robots"]',
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow'
    );

    if (path !== undefined) {
      const canonicalUrl = `${baseUrl}${path}`;
      setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);

      let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', canonicalUrl);
    }

    const existingLd = document.getElementById(ROUTE_JSONLD_ID);
    if (existingLd) existingLd.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = ROUTE_JSONLD_ID;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const el = document.getElementById(ROUTE_JSONLD_ID);
      if (el) el.remove();
    };
  }, [title, description, path, image, noIndex, jsonLd]);
}
