import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { canonicalUrl, jsonLdScript, sitemapXml } from '../src/seo';

describe('jsonLdScript', () => {
  it('cannot close its own script tag, and still reads back as the same data', () => {
    const data = { a: '</script><b>&"' };
    const out = jsonLdScript(data);
    expect(out).not.toContain('</script');
    expect(JSON.parse(out)).toEqual(data);
  });
});

describe('sitemapXml', () => {
  it('lists each address once, sorted, with nothing but the address', () => {
    const xml = sitemapXml(['https://opensourcewrench.com/b', 'https://opensourcewrench.com/', 'https://opensourcewrench.com/b']);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])).toEqual(['https://opensourcewrench.com/', 'https://opensourcewrench.com/b']);
    expect(xml).not.toMatch(/lastmod|changefreq|priority/);
  });
});

it('points crawlers at the sitemap', () => {
  expect(readFileSync('public/robots.txt', 'utf8').split('\n')).toContain('Sitemap: https://opensourcewrench.com/sitemap.xml');
});

describe('canonicalUrl', () => {
  it('gives every page one address: no www, no .html, no trailing slash', () => {
    expect(canonicalUrl('/')).toBe('https://opensourcewrench.com/');
    expect(canonicalUrl('/index.html')).toBe('https://opensourcewrench.com/');
    expect(canonicalUrl('/about.html')).toBe('https://opensourcewrench.com/about');
    expect(canonicalUrl('/builds/x/torque.html')).toBe('https://opensourcewrench.com/builds/x/torque');
    expect(canonicalUrl('/builds/x/')).toBe('https://opensourcewrench.com/builds/x');
  });
});
