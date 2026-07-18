import { useEffect } from 'react';

interface HeadProps {
  title: string;
  description: string;
  canonical: string;
  ogImage?: string;
  jsonLd?: Record<string, unknown>;
}

/**
 * Manages document <head> — sets title, meta description, OG tags,
 * canonical URL, and injects JSON-LD structured data.
 * No external dependencies; uses direct DOM manipulation.
 */
export default function Head({ title, description, canonical, ogImage, jsonLd }: HeadProps) {
  useEffect(() => {
    // Title
    document.title = title;

    // Helper: upsert a <meta> tag by attribute name + value
    function upsertMeta(attr: string, attrValue: string, content: string) {
      let el = document.querySelector(`meta[${attr}="${attrValue}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, attrValue);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    }

    // Meta description
    upsertMeta('name', 'description', description);

    // OpenGraph
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:type', 'article');
    if (ogImage) upsertMeta('property', 'og:image', ogImage);

    // Twitter card
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);

    // Canonical link
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', canonical);

    // JSON-LD structured data
    const jsonLdId = 'learn-jsonld';
    let script = document.getElementById(jsonLdId) as HTMLScriptElement | null;
    if (jsonLd) {
      if (!script) {
        script = document.createElement('script');
        script.id = jsonLdId;
        script.type = 'application/ld+json';
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else if (script) {
      script.remove();
    }

    // Cleanup on unmount
    return () => {
      const s = document.getElementById(jsonLdId);
      if (s) s.remove();
    };
  }, [title, description, canonical, ogImage, jsonLd]);

  return null;
}
