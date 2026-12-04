import { useEffect } from 'react';
import { siteConfig } from '../config/site';

interface PageMeta {
  title: string;
  description: string;
  path?: string;
  image?: string;
}

function upsertMeta(attribute: 'name' | 'property', key: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function upsertLink(rel: string, href: string): void {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', rel);
    document.head.appendChild(element);
  }
  element.setAttribute('href', href);
}

export function usePageMeta({ title, description, path = '/', image }: PageMeta): void {
  useEffect(() => {
    const fullTitle = title.includes(siteConfig.name)
      ? title
      : `${title} — ${siteConfig.name}`;
    // L'application utilise un routage par ancre : les URL partageables
    // conservent donc le fragment « # ».
    const url = `${siteConfig.siteUrl}/#${path}`;
    const imageUrl = image || `${siteConfig.siteUrl}/images/hero-comoros.jpg`;

    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:image', imageUrl);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imageUrl);
    upsertLink('canonical', url);
  }, [description, image, path, title]);
}
