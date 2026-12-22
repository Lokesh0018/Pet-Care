import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { site } from '@/config/site';

interface SeoOptions { title?: string; description?: string; image?: string; }

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

/** Per-route title, description, canonical and Open Graph tags */
export function useSeo({ title, description, image }: SeoOptions) {
  const { pathname } = useLocation();
  useEffect(() => {
    const fullTitle = title ? `${title} | ${site.name}` : `${site.name} — Premium Pet Grooming, Spa & Care`;
    const desc = description ?? site.description;
    document.title = fullTitle;
    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    if (image) setMeta('property', 'og:image', image);
    if (site.url) {
      const url = `${site.url}${pathname === '/' ? '' : pathname}`;
      setMeta('property', 'og:url', url);
      let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = url;
    }
  }, [title, description, image, pathname]);
}
