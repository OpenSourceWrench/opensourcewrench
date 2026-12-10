/** The one address search engines should use for the site: no www. */
export const SITE = 'https://opensourcewrench.com';

/** A picture shown when a page is shared. `src` is a path on the site, like `/logo.png`. */
export interface ShareImage { src: string; alt: string }

/** The address a page should be known by. The site answers at /about, /about.html, and with a
 *  trailing slash; this picks one so search engines don't count them as different pages. */
export function canonicalUrl(pathname: string): string {
  const path = pathname.replace(/\.html$/, '').replace(/(^|\/)index$/, '$1').replace(/\/+$/, '');
  return `${SITE}${path || '/'}`;
}
