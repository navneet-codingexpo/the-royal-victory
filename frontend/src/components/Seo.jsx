import { useEffect } from 'react';
import { brand } from '../content/brand';

function upsertMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function Seo({ title, description }) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${brand.seo.titleSuffix}`
      : brand.seo.titleSuffix;
    const desc = description || brand.seo.defaultDescription;

    document.title = fullTitle;
    upsertMeta('name', 'description', desc);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', desc);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', desc);
  }, [title, description]);

  return null;
}
