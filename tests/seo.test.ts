import { describe, expect, it } from 'vitest';
import { canonicalUrl } from '../src/seo';

describe('canonicalUrl', () => {
  it('gives every page one address: no www, no .html, no trailing slash', () => {
    expect(canonicalUrl('/')).toBe('https://opensourcewrench.com/');
    expect(canonicalUrl('/index.html')).toBe('https://opensourcewrench.com/');
    expect(canonicalUrl('/about.html')).toBe('https://opensourcewrench.com/about');
    expect(canonicalUrl('/builds/x/torque.html')).toBe('https://opensourcewrench.com/builds/x/torque');
    expect(canonicalUrl('/builds/x/')).toBe('https://opensourcewrench.com/builds/x');
  });
});
