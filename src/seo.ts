/** The one address search engines should use for the site: no www. */
export const SITE = 'https://opensourcewrench.com';

/** A picture shown when a page is shared. `src` is a path on the site, like `/logo.png`. */
export interface ShareImage { src: string; alt: string }

/** A sitemap of the given addresses: each once, sorted. Only addresses, since search engines
 *  ignore the optional fields when they can't trust them. */
export function sitemapXml(urls: string[]): string {
  const locs = [...new Set(urls)].sort().map((u) => `  <url><loc>${u}</loc></url>`);
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...locs, '</urlset>', ''].join('\n');
}

/** Structured data as script text. `<` is escaped so a value can never close the script tag. */
export function jsonLdScript(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Who publishes the site, for search engines. */
export const ORGANIZATION = { '@type': 'Organization', name: 'OpenSourceWrench', url: `${SITE}/`, logo: `${SITE}/logo.png` };

/** The trail from the home page to a page, for search results. */
export function breadcrumbs(items: { name: string; url: string }[]): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: x.url })),
  };
}

/** The address a page should be known by. The site answers at /about, /about.html, and with a
 *  trailing slash; this picks one so search engines don't count them as different pages. */
export function canonicalUrl(pathname: string): string {
  const path = pathname.replace(/\.html$/, '').replace(/(^|\/)index$/, '$1').replace(/\/+$/, '');
  return `${SITE}${path || '/'}`;
}
