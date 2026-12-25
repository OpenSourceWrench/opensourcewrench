// Reads the HTML of two real builds of the site: the real builds, and the fixtures.
import { KOFI, REPO } from '../src/site';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { parse } from 'node-html-parser';
import { beforeAll, describe, expect, it } from 'vitest';
import { DISCLAIMER } from '../src/builds/disclaimer';

const root = mkdtempSync(join(tmpdir(), 'osw-site-'));
const real = join(root, 'real');
const fixture = join(root, 'fixture');
const ENGINE = 'builds/vw-air-cooled-1776';

beforeAll(() => {
  const run = (out: string, dir: string) =>
    execFileSync('npx', ['astro', 'build', '--outDir', out], { env: { ...process.env, BUILDS_DIR: dir, NODE_ENV: 'production' }, stdio: 'pipe' });
  run(real, 'builds');
  run(fixture, 'tests/fixtures/valid');
});

const doc = (site: string, path: string) => parse(readFileSync(join(site, `${path}.html`), 'utf8'));
const files = (site: string) => readdirSync(site, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html'));
const words = (s: string) => s.replace(/\s+/g, ' ').trim();

describe.each([['real', real], ['fixture', fixture]])('every page of the %s site', (_name, site) => {
  it('has its own title and description, one h1, no raw references and no form fields', () => {
    const titles = new Set<string>();
    for (const f of files(site)) {
      const d = doc(site, f.replace('.html', ''));
      const title = d.querySelector('title')!.text;
      expect(titles.has(title), `${f}: ${title}`).toBe(false);
      titles.add(title);
      expect(d.querySelector('meta[name=description]')?.getAttribute('content'), f).toBeTruthy();
      expect(d.querySelectorAll('h1').length, f).toBe(1);
      if (!/404/.test(f)) for (const p of DISCLAIMER) expect(words(d.querySelector('#disclaimer')!.text), f).toContain(p);
      d.querySelectorAll('script, style').forEach((x) => x.remove());
      expect(d.text, f).not.toMatch(/[{}]|undefined|\[object/);
      expect(d.querySelectorAll('input, textarea, select').length, f).toBe(0);
    }
  });
  it('has no duplicate IDs and no dead links', () => {
    const idsOf = new Map<string, Set<string>>();
    for (const f of files(site)) {
      const list = doc(site, f.replace('.html', '')).querySelectorAll('[id]').map((x) => x.id);
      expect(list.filter((x, i) => list.indexOf(x) !== i), f).toEqual([]);
      idsOf.set(f, new Set(list));
    }
    for (const f of files(site)) {
      const d = doc(site, f.replace('.html', ''));
      const links = [...d.querySelectorAll('a[href]').map((a) => a.getAttribute('href')!), ...d.querySelectorAll('img[src]').map((i) => i.getAttribute('src')!)];
      for (const href of links.filter((h) => /^[/#]/.test(h))) {
        const [path, hash] = href.split('#');
        const target = path === '' ? f : path === '/' ? 'index.html' : path.slice(1);
        const page = existsSync(join(site, `${target}.html`)) ? `${target}.html` : target;
        expect(existsSync(join(site, page)), `${f} -> ${href}`).toBe(true);
        if (hash) expect(idsOf.get(page)?.has(hash), `${f} -> ${href}`).toBe(true);
      }
    }
  });
});

const meta = (d: ReturnType<typeof parse>, key: string) =>
  d.querySelector(`meta[property="${key}"], meta[name="${key}"]`)?.getAttribute('content');
const noindex = (d: ReturnType<typeof parse>) => d.querySelector('meta[name=robots]')?.getAttribute('content') === 'noindex';

describe.each([['real', real], ['fixture', fixture]])('search and share tags on the %s site', (_name, site) => {
  it('gives every indexable page one canonical address, and keeps 404 and print pages out of search', () => {
    const canonicals = new Set<string>();
    for (const f of files(site)) {
      const d = doc(site, f.replace('.html', ''));
      const links = d.querySelectorAll('link[rel=canonical]');
      // Out of search: the 404 page, printable versions, and every page of a guide that's still a draft.
      if (/(^|\/)(404|print)\.html$/.test(f) || d.querySelector('.draft-banner')) {
        expect(noindex(d), f).toBe(true);
        expect(links, f).toHaveLength(0);
        continue;
      }
      expect(noindex(d), f).toBe(false);
      expect(links, f).toHaveLength(1);
      const href = links[0].getAttribute('href')!;
      expect(href, f).toMatch(/^https:\/\/opensourcewrench\.com\//);
      expect(href, f).not.toMatch(/\.html|www\./);
      expect(canonicals.has(href), `${f}: ${href}`).toBe(false);
      canonicals.add(href);
    }
  });
  it('has titles that read as labels and descriptions search engines show whole', () => {
    const HOME = 'OpenSourceWrench: free engine rebuild guides with sourced specs';
    for (const f of files(site)) {
      const d = doc(site, f.replace('.html', ''));
      const title = d.querySelector('title')!.text;
      const description = meta(d, 'description')!;
      if (!noindex(d)) {
        expect(description.length, `${f}: ${description}`).toBeGreaterThanOrEqual(70);
        expect(description.length, `${f}: ${description}`).toBeLessThanOrEqual(160);
      }
      if (f === 'index.html') expect(title).toBe(HOME);
      else expect(title, f).toMatch(/ \| OpenSourceWrench$/);
      const slug = f.match(/^builds\/([^/.]+)/)?.[1];
      if (slug) expect(title, f).not.toContain(doc(site, `builds/${slug}`).querySelector('h1')!.text.trim());
      if (/step\/\w+\.html$/.test(f)) expect(title.startsWith(`${d.querySelector('h1')!.text.trim()} `), f).toBe(true);
      if (f.endsWith('/basics.html') && /timing/i.test(description)) expect(d.querySelector('main')!.text, f).toMatch(/timing/i);
    }
  });
  it('has structured data that parses, says nothing empty, and matches the page', () => {
    for (const f of files(site)) {
      const d = doc(site, f.replace('.html', ''));
      for (const el of d.querySelectorAll('meta, link')) expect(el.getAttribute('content') ?? '', f).not.toMatch(/undefined|null|\[object/);
      const data = d.querySelectorAll('script[type="application/ld+json"]').map((s) => {
        expect(s.text, f).not.toMatch(/undefined|null|\[object/);
        return JSON.parse(s.text);
      });
      const types = data.map((x) => x['@type']);
      const canonical = d.querySelector('link[rel=canonical]')?.getAttribute('href');
      if (f === 'index.html') expect(types.sort(), f).toEqual(['Organization', 'WebSite']);
      else if (/^builds\/[^/]+\.html$/.test(f)) expect(types, f).toEqual(['TechArticle']);
      else if (f.startsWith('builds/') && canonical) {
        expect(types, f).toEqual(['BreadcrumbList']);
        const items = data[0].itemListElement;
        expect(items, f).toHaveLength(3);
        expect(items[2].item, f).toBe(canonical);
      }
    }
  });
  it('lists every searchable page in the sitemap, and nothing else', () => {
    const want = new Set<string>();
    for (const f of files(site)) {
      const href = doc(site, f.replace('.html', '')).querySelector('link[rel=canonical]')?.getAttribute('href');
      if (href) want.add(href);
    }
    const locs = [...readFileSync(join(site, 'sitemap.xml'), 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(new Set(locs)).toEqual(want);
    expect(locs.length).toBe(want.size);
    for (const loc of locs) expect(loc).not.toMatch(/\/print|\.zip|404/);
  });
  it('has share tags that match the page', () => {
    for (const f of files(site)) {
      const d = doc(site, f.replace('.html', ''));
      expect(meta(d, 'og:title'), f).toBe(d.querySelector('title')!.text);
      expect(meta(d, 'og:description'), f).toBe(meta(d, 'description'));
      expect(meta(d, 'og:site_name'), f).toBe('OpenSourceWrench');
      const image = meta(d, 'og:image')!;
      expect(image, f).toMatch(/^https:\/\/opensourcewrench\.com\//);
      expect(image, `${f}: share sites don't show SVG`).toMatch(/\.(png|jpe?g|webp)$/i);
      expect(existsSync(join(site, decodeURI(new URL(image).pathname))), `${f}: ${image}`).toBe(true);
      const canonical = d.querySelector('link[rel=canonical]')?.getAttribute('href');
      expect(meta(d, 'og:url'), f).toBe(canonical);
    }
  });
});

describe('a guide that has never been released', () => {
  const DRAFT = 'builds/type4-guide';
  const pages = () => files(fixture).filter((f) => f.startsWith(`${DRAFT}.html`) || f.startsWith(`${DRAFT}/`));
  it('says DRAFT at the top of every page, print included', () => {
    expect(pages().length).toBeGreaterThan(5);
    for (const f of pages()) {
      const banner = doc(fixture, f.replace('.html', '')).querySelector('.draft-banner');
      expect(banner, f).toBeTruthy();
      expect(banner!.text, f).toMatch(/^DRAFT/);
      expect(banner!.text, f).toMatch(/hasn't been checked/);
    }
  });
  it('stays out of search and out of the sitemap', () => {
    for (const f of pages()) expect(noindex(doc(fixture, f.replace('.html', ''))), f).toBe(true);
    expect(readFileSync(join(fixture, 'sitemap.xml'), 'utf8')).not.toContain('type4-guide');
  });
  it('is tagged Draft on the home page', () => {
    const card = doc(fixture, 'index').querySelectorAll('.card').find((c) => c.getAttribute('href') === `/${DRAFT}`)!;
    expect(card.querySelector('.card-draft')?.text).toBe('Draft');
  });
  it('leaves released guides alone', () => {
    const released: [string, string][] = [[real, 'vw-air-cooled-1776'], [fixture, 'marine-engine'], [fixture, 'twin-engine']];
    for (const [site, slug] of released) for (const f of files(site).filter((x) => x.startsWith(`builds/${slug}`))) {
      expect(doc(site, f.replace('.html', '')).querySelector('.draft-banner'), f).toBeNull();
    }
    expect(doc(fixture, 'index').querySelectorAll('.card-draft')).toHaveLength(1);
  });
});

it('has nothing from Twitter or X, or any other social network: no links, no tags, no scripts', () => {
  for (const site of [real, fixture]) for (const f of files(site)) {
    const html = readFileSync(join(site, f), 'utf8');
    expect(html, f).not.toMatch(/twitter|\/\/(www\.)?x\.com|facebook\.com|linkedin\.com|instagram\.com|tiktok\.com/i);
  }
});

it('credits other sites with plain links, and never embeds or loads anything from them', () => {
  for (const site of [real, fixture]) for (const f of files(site)) {
    const d = doc(site, f.replace('.html', ''));
    expect(d.querySelectorAll('iframe, embed, object, video, audio'), f).toHaveLength(0);
    for (const el of d.querySelectorAll('script[src], img[src], link[href]:not([rel=canonical]), source[src]')) {
      const url = el.getAttribute('src') ?? el.getAttribute('href')!;
      expect(url, `${f}: loads ${url}`).not.toMatch(/^(https?:)?\/\//);
    }
  }
});

it('lists released guides first, oldest release first, and drafts after them', () => {
  const order = (site: string) => doc(site, 'index').querySelectorAll('.cards .card').map((c) => c.getAttribute('href')).filter((h) => h?.startsWith('/builds/'));
  expect(order(real).slice(0, 2)).toEqual(['/builds/vw-air-cooled-1776', '/builds/honda-cb360']);
  expect(order(fixture).at(-1)).toBe('/builds/type4-guide');
});

it('titles the disclaimer "Disclaimer", in two paragraphs, everywhere it appears', () => {
  for (const site of [real, fixture]) for (const f of files(site).filter((x) => !/404/.test(x))) {
    const d = doc(site, f.replace('.html', '')).querySelector('#disclaimer')!;
    expect(d.querySelector('h2')!.text, f).toBe('Disclaimer');
    expect(d.querySelectorAll('p'), f).toHaveLength(2);
    expect(d.text, f).not.toMatch(/apply only to the exact engine/);
  }
  expect(readFileSync('README.md', 'utf8')).toContain('## Disclaimer');
  expect(readFileSync('README.md', 'utf8')).not.toMatch(/apply only to the exact engine/);
});

describe('the Sources page', () => {
  const page = (slug: string) => doc(real, `builds/${slug}/sources`);
  it('says in a badge that every source is one we trust', () => {
    for (const slug of ['vw-air-cooled-1776', 'honda-cb360']) {
      expect(words(page(slug).querySelector('.trust-badge')!.text)).toBe("We only use sources we trust: ones we've found and relied on over the years, or ones we've done business with.");
    }
  });
  it('thanks the providers first, with links to them, most cited first', () => {
    const cards = (slug: string) => page(slug).querySelectorAll('.providers .provider');
    const vw = cards('vw-air-cooled-1776').map((c) => c.querySelector('.provider-name')!.text);
    expect(vw).toEqual(expect.arrayContaining(['JBugs', 'TheSamba']));
    const cm = cards('honda-cb360').find((c) => c.querySelector('.provider-name')!.text === 'Common Motor Collective')!;
    expect(cm.querySelector('a.provider-name')!.getAttribute('href')).toBe('https://www.common-motor.com');
    expect(cm.querySelector('.provider-thanks')!.text).toMatch(/^I've bought a lot of parts from Common Motor Collective, and their videos are great\. Thanks to them for hosting the factory service manuals/);
    expect(cm.classList.contains('provider-recommended')).toBe(true);
    expect(cm.querySelector('.provider-tag')!.text).toBe('Recommended');
    expect(cm.querySelector('a.provider-videos')!.getAttribute('href')).toBe('https://www.youtube.com/@common-motor');
    expect(cards('honda-cb360')[0].querySelector('.provider-name')!.text).toBe('Common Motor Collective');
    expect(cards('vw-air-cooled-1776').some((c) => c.classList.contains('provider-recommended') && c.text.includes('Common Motor'))).toBe(false);
    for (const slug of ['vw-air-cooled-1776', 'honda-cb360']) {
      const uses = cards(slug).filter((c) => !c.classList.contains('provider-recommended')).map((c) => { const u = c.querySelector('.provider-uses')?.text ?? ''; return /once/.test(u) ? 1 : Number(u.match(/\d+/)?.[0] ?? 0); });
      expect(uses, slug).toEqual([...uses].sort((a, b) => b - a));
      const first = page(slug).querySelector('main')!.innerHTML;
      expect(first.indexOf('class="providers"'), slug).toBeLessThan(first.indexOf('class="provided"'));
    }
  });
  it("puts Larry's Off Road first on the VW, recommended, though no value cites them", () => {
    const first = page('vw-air-cooled-1776').querySelector('.providers .provider')!;
    expect(first.classList.contains('provider-recommended')).toBe(true);
    expect(first.querySelector('a.provider-name')!.text).toBe("Larry's Off Road");
    expect(first.querySelector('a.provider-name')!.getAttribute('href')).toBe('https://www.larrysoffroad.com');
    expect(first.querySelector('.provider-tag')!.text).toBe('Recommended');
    expect(words(first.querySelector('.provider-thanks')!.text)).toMatch(/Larry and Ron/);
    expect(words(first.querySelector('.provider-thanks')!.text)).toMatch(/For parts, advice, and machine work, call Larry!$/);
    expect(first.querySelector('a.provider-phone')!.getAttribute('href')).toBe('tel:+19372759501');
    expect(first.querySelector('.provider-uses')).toBeNull();
    expect(page('honda-cb360').text).not.toMatch(/Larry/);
  });
  it('then lists every source on the web once, under who provided it', () => {
    for (const slug of ['vw-air-cooled-1776', 'honda-cb360']) {
      const links = page(slug).querySelectorAll('.provided .sources a').map((a) => a.getAttribute('href'));
      const web = JSON.parse(readFileSync(`builds/${slug}/sources.json`, 'utf8')).sources.filter((s: { url?: string }) => s.url);
      for (const s of web) expect(links, `${slug}: ${s.id}`).toContain(s.url);
    }
    expect(words(page('honda-cb360').querySelector('#provider-dotheton')!.text)).toMatch(/DO THE TON/);
  });
  it('has no "Other sources": a source that links to nothing and credits no one is left off', () => {
    for (const slug of ['vw-air-cooled-1776', 'honda-cb360']) {
      expect(page(slug).querySelector('#provider-other'), slug).toBeNull();
      expect(page(slug).text, slug).not.toMatch(/Other sources/);
    }
    expect(page('vw-air-cooled-1776').querySelector('.provided')!.text).not.toMatch(/Builder.s wiring diagram/);
    expect(words(page('vw-air-cooled-1776').querySelector('.provider-thanks')!.text)).toMatch(/^A lot of this guide comes from/);
  });
});

it('opens each guide with the stock engine, then what this build is', () => {
  const cb = doc(real, 'builds/honda-cb360');
  const summary = words(cb.querySelector('.hero-summary')!.text);
  expect(summary).toMatch(/^The Honda CB360 engine is an air-cooled 356 cc parallel twin/);
  expect(summary).toMatch(/CB360E-2222613 or later/);
  expect(summary).not.toMatch(/Mikuni/);
  expect(cb.querySelector('#this-build')).toBeNull();
  expect(cb.querySelector('#builds .built-card a')!.getAttribute('href')).toBe('/builds/honda-cb360/built/maintainer');
  const g1 = doc(real, 'builds/honda-cb360/built/maintainer').querySelectorAll('.built-tweaks li').find((li) => li.querySelector('a.built-step')!.text.startsWith('G1.'))!;
  expect(words(g1.text)).toMatch(/Dime City Cycles Mikuni VM30 carburetors/);
  expect(g1.querySelector('.badge-src')!.text).toMatch(/Dime City Cycles: Mikuni VM30/);
  const dcc = doc(real, 'builds/honda-cb360/sources').querySelector('#provider-dime-city-cycles')!;
  expect(dcc.querySelector('h3 a')!.getAttribute('href')).toBe('https://www.dimecitycycles.com');
  expect(dcc.querySelector('.sources a')!.getAttribute('href')).toBe('https://www.dimecitycycles.com/mikuni-30mm-carburetor-complete-kit-cb-cl360.html');
  expect(readFileSync(join(real, 'sitemap.xml'), 'utf8')).toContain('<loc>https://opensourcewrench.com/builds/honda-cb360/built/maintainer</loc>');
  expect(doc(real, 'builds/honda-cb360/print').text).not.toMatch(/Mikuni/);
  const vw = doc(real, 'builds/vw-air-cooled-1776');
  expect(words(vw.querySelector('.hero-summary')!.text)).toMatch(/^A 1776 is a Volkswagen Type 1 air-cooled flat four.*stock 69mm crank/);
  expect(words(vw.querySelector('.hero-summary')!.text)).toMatch(/This guide is for a dual-port 1776/);
  expect(vw.querySelector('.hero-build')).toBeNull();
  expect(vw.querySelector('#builds .built-card a')!.getAttribute('href')).toBe('/builds/vw-air-cooled-1776/built/maintainer');
  expect(readFileSync(join(real, 'sitemap.xml'), 'utf8')).toContain('<loc>https://opensourcewrench.com/builds/vw-air-cooled-1776/built/maintainer</loc>');
  // Kustom1's own words still name the Engle cam instructions, as a quote.
  expect(doc(real, 'builds/vw-air-cooled-1776/print').text).not.toMatch(/Engle W100|Schadek|98-1952-B|98-1334-B/);
  const vwBuild = doc(real, 'builds/vw-air-cooled-1776/built/maintainer');
  expect(words(vwBuild.querySelector('.built-parts')!.text)).toMatch(/Engle W100/);
  expect(vwBuild.querySelector('.built-tweaks')!.text).toMatch(/56cc chambers/);
});

it('opens the home page with what the site is: open source, no ads, and downloadable', () => {
  const lead = doc(fixture, 'index').querySelector('.home-lead')!;
  expect(words(lead.text)).toBe('Open-source mechanical reference guides, with the code, sources, and resources behind them. No ads, and every guide is yours to download.');
  expect(lead.querySelector('a')!.getAttribute('href')).toBe(REPO);
});

it('calls engines that may become guides "Future guides", not "Coming soon"', () => {
  const d = doc(fixture, 'index');
  expect(d.querySelector('#planned-h')!.text).toBe('Future guides');
  expect(words(d.querySelector('.planned .lead')!.text)).toBe("Engines I've rebuilt, with photos and notes. They may become guides here someday.");
  expect(d.text).not.toMatch(/Coming soon/);
});

it('names the 1776 overview for search', () => {
  expect(doc(real, ENGINE).querySelector('title')!.text).toBe('VW Air Cooled 1776 rebuild guide | OpenSourceWrench');
});

it('adds a step id to the title only when the step would share a title with another page', () => {
  expect(doc(real, `${ENGINE}/step/B1`).querySelector('title')!.text).not.toContain('(step');
  expect(doc(real, `${ENGINE}/step/H1`).querySelector('title')!.text).toBe('Exhaust (step H1) | VW Air Cooled 1776 | OpenSourceWrench');
});

it('describes the setup page by what this build actually lists', () => {
  const d = doc(real, `${ENGINE}/basics`).querySelector('meta[name=description]')!.getAttribute('content')!;
  expect(d).toMatch(/ignition timing/);
});

it('points the torque page at its own address', () => {
  expect(doc(real, `${ENGINE}/torque`).querySelector('link[rel=canonical]')!.getAttribute('href'))
    .toBe(`https://opensourcewrench.com/${ENGINE}/torque`);
});

it('links to About and Contact from the bottom of every page', () => {
  for (const f of files(real).filter((x) => !/404/.test(x))) {
    expect(doc(real, f.replace('.html', '')).querySelectorAll('.foot-links a').map((a) => a.getAttribute('href')), f).toEqual(['/', '/about', '/contact']);
  }
  expect(doc(real, 'about').querySelector('h1')!.text).toBe('About');
  expect(words(doc(real, 'about').querySelector('main')!.text)).toContain('This is a prototype and a work in progress.');
  expect(words(doc(real, 'about').querySelector('main')!.text)).toContain('LLMs were used to create and curate the build files');
  expect(words(doc(real, 'about').querySelector('main > p')!.text)).toMatch(/^I'm Charlie: tinkerer, traveler, sailor\./);
  expect(words(doc(real, 'about').querySelector('main > p')!.text)).toContain('outside my day job I enjoy restoring old stuff: motorcycles, cars, boats, engines, and more.');
  const aboutText = words(doc(real, 'about').querySelectorAll('main > p, main > h2, main > ul').map((x) => x.text).join(' '));
  expect(aboutText).not.toMatch(/\b(we|we're|we've|our|us)\b/i);
  const links = doc(real, 'about').querySelectorAll('main a').map((x) => x.getAttribute('href'));
  for (const file of ['docs/design.md', 'CONTRIBUTING.md']) {
    expect(links).toContain(`${REPO}/blob/main/${file}`);
    expect(existsSync(file), file).toBe(true);
  }
  expect(doc(real, 'contact').querySelector('h1')!.text).toBe('Contact');
  expect(doc(real, 'contact').querySelector('main a[href^=mailto]')!.getAttribute('href')).toBe('mailto:contact@opensourcewrench.com');
});

it('names the maintainer only as Charlie, apart from the Ko-fi address', () => {
  expect(REPO).toBe('https://github.com/OpenSourceWrench/opensourcewrench');
  for (const f of files(real)) expect(readFileSync(join(real, f), 'utf8').replaceAll(KOFI, ''), f).not.toMatch(/c[o0]llins/i);
});

it('asks for support on Ko-fi at the bottom of every page, with a plain link and no script', () => {
  expect(KOFI).toBe('https://ko-fi.com/charliec0llins');
  for (const f of files(real).filter((x) => !/404/.test(x))) {
    const d = doc(real, f.replace('.html', ''));
    const support = d.querySelector('.foot .support');
    expect(words(support!.text), f).toContain('Hey, if this is helpful to you, your support in any way helps me keep it going. Thanks!');
    expect(support!.querySelector('a')!.getAttribute('href'), f).toBe(KOFI);
    expect(support!.querySelector('a')!.classList.contains('badge'), `${f}: Ko-fi link is a badge`).toBe(true);
    expect(support!.querySelector('strong.support-lead')!.text, f).toBe('Hey, if this is helpful to you, your support in any way helps me keep it going. Thanks!');
    expect(words(support!.text), f).toContain('No ads here: I hate them too. If you find this useful, please chip in.');
    expect(d.querySelectorAll('script[src*="ko-fi"], iframe').length, f).toBe(0);
  }
});

describe('the 1776', () => {
  it('shows the top end in order, with what comes first', () => {
    const d = doc(real, `${ENGINE}/top-end`);
    expect(d.querySelectorAll('.step').map((s) => s.id)).toEqual(['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9']);
    expect(words(d.querySelector('#C6 .do-first')!.text)).toBe('Do first: C5 Cylinder deflectors or cool tins');
    expect(d.querySelector('#C5 .badge-stop')).toBeTruthy();
    expect(doc(real, `${ENGINE}/wrap-up`).querySelector('#L4 .badge-confirm')).toBeTruthy();
  });
  it('has all 12 categories in the menu, and links to steps done elsewhere', () => {
    const letters = doc(real, ENGINE).querySelectorAll('.nav-cat-id').map((x) => x.text).join('');
    expect(letters).toBe('ABCDEFGHIJKL');
    expect(doc(real, `${ENGINE}/cooling`).querySelector('.elsewhere')!.text).toContain('Cylinder deflectors or cool tins');
    const cam = doc(real, `${ENGINE}/cam-and-timing`);
    expect(cam.querySelectorAll('.step')).toHaveLength(0);
    expect(cam.querySelector('.elsewhere')!.text).toContain('Valve lash');
  });
  it('lists every step on the overview by name', () => {
    expect(doc(real, ENGINE).querySelectorAll('.outline ul a')).toHaveLength(43);
  });
  it('fills in torque from the table', () => {
    expect(words(doc(real, `${ENGINE}/bottom-end`).querySelector('#B7 .field-torque')!.text)).toContain('T2 18 to 25 ft-lb');
    const t = doc(real, `${ENGINE}/torque`);
    expect(t.querySelectorAll('tbody tr')).toHaveLength(20);
    expect(words(t.querySelector('#T16')!.text)).toMatch(/about 12 ft-lb.*10\.8 to 14\.5 ft-lb/);
    expect(words(t.querySelector('#T7')!.text)).toMatch(/217 ft-lb.*Volkswagen, Technical Data for Workshop Use.*p\.42 to 43 says 217 lb ft/);
    expect(t.text).not.toContain("Builder's choice");
    expect(t.querySelector('#T1 .cited')!.text).toBe('B2');
  });
  it('lists every diagram', () => {
    expect(doc(real, `${ENGINE}/diagrams`).querySelectorAll('.figure').map((f) => f.id)).toEqual(Array.from({ length: 32 }, (_x, i) => `diagram-${i + 1}`));
    expect(existsSync(join(real, `${ENGINE}/open-questions.html`))).toBe(false);
  });
  it('gives every step its own page', () => {
    const d = doc(real, `${ENGINE}/step/C5`);
    expect(d.querySelector('h1')!.text).toBe('Cylinder deflectors or cool tins');
    expect(d.querySelectorAll('.step').map((s) => s.id)).toEqual(['C5']);
    expect(d.querySelector('.page-head a')!.getAttribute('href')).toBe(`/${ENGINE}/top-end`);
    expect(d.querySelectorAll('.pager a').map((a) => a.getAttribute('href'))).toEqual([`/${ENGINE}/step/C4`, `/${ENGINE}/step/C6`]);
  });
  it('has firing order and settings in the reference menu', () => {
    const d = doc(real, `${ENGINE}/basics`);
    expect(d.querySelector('.nav')!.text).toContain('Firing order and setup');
    expect(d.querySelector('main .figure')!.text).toContain('Diagram 24');
    for (const s of ['1-4-3-2', '7.5 degrees BTDC', '12mm flat-seat plugs', 'from your parts']) expect(d.querySelector('main')!.text, s).toContain(s);
  });
  it('is named for the engine and says nothing about one car or its progress', () => {
    const d = doc(real, ENGINE);
    expect(d.querySelector('h1')!.text).toBe('VW: Air Cooled 1776');
    for (const page of [d, doc(real, 'index')]) expect(page.querySelectorAll('.hero, .card').map((x) => x.text).join(' ')).not.toMatch(/1969|being (re)?built|in progress/i);
  });
  it('has every source on its own page, after Reference in the menu, and not on the overview', () => {
    // The builder's own wiring diagram links to nothing and credits no one, so it's left off.
    const { sources } = JSON.parse(readFileSync(join(ENGINE, 'sources.json'), 'utf8')) as { sources: { id: string; title: string; url?: string }[] };
    sources.splice(sources.findIndex((s) => s.id === 'builder-wiring-diagram'), 1);
    // The maintainer's build cites its own sources, and they're credited here too.
    sources.push(...JSON.parse(readFileSync(join(ENGINE, 'built/maintainer/build.json'), 'utf8')).sources);
    const d = doc(real, `${ENGINE}/sources`);
    const items = d.querySelectorAll('.sources li');
    expect(items).toHaveLength(sources.length);
    sources.forEach((s) => expect(items.some((i) => words(i.text).includes(s.title) && (!s.url || i.querySelector('a')?.getAttribute('href') === s.url)), s.title).toBe(true));
    const menu = words(d.querySelector('.nav')!.text);
    expect(menu.indexOf('Sources')).toBeGreaterThan(menu.indexOf('Look out for'));
    expect(doc(real, ENGINE).querySelector('.sources')).toBeNull();
  });
  it('prints whole', () => {
    const p = doc(real, `${ENGINE}/print`);
    expect(p.querySelectorAll('.step')).toHaveLength(43);
    for (const id of ['T20', 'M9', 'S12']) expect(p.querySelector(`#${id}`), id).toBeTruthy();
    expect(p.text).toMatch(/Revision \d+(, [A-Z][a-z]+ \d+, \d{4}| \(draft\))/);
    expect(p.text).toContain('CC BY-SA 4.0');
    expect(p.querySelector('.sources')).toBeTruthy();
  });
});

describe('the fixtures', () => {
  it('each have a card, and planned engines have one with no link', () => {
    const d = doc(fixture, 'index');
    expect(d.querySelectorAll('a.card')).toHaveLength(3);
    expect(d.querySelectorAll('.card-planned').map((x) => words(x.text))).toEqual(['Fake: Planned engine']);
    expect(existsSync(join(fixture, 'builds/planned-engine/assets/cover.svg'))).toBe(true);
    expect(existsSync(join(fixture, 'builds/planned-engine.html'))).toBe(false);
  });
  it('show a skipped category in the menu, with the reason on its page', () => {
    const d = doc(fixture, 'builds/marine-engine/ignition');
    expect(d.querySelector('main')!.text).toContain('Diesel: there is no spark ignition.');
    expect(words(d.querySelector('.nav')!.text)).toContain('Ignition (skipped)');
  });
  it('keep their own values', () => {
    expect(doc(fixture, 'builds/type4-guide/torque').querySelector('#T1')!.text).toContain('111 ft-lb');
    const marine = doc(fixture, 'builds/marine-engine/torque').querySelector('#T1')!.text;
    expect(marine).toContain('222 ft-lb, then 90°');
    expect(marine).not.toContain('111');
  });
  it('say which revision they are on every page, and list what changed', () => {
    for (const f of files(fixture).filter((x) => x.startsWith('builds/marine-engine') && x.endsWith('.html'))) {
      expect(words(doc(fixture, f.replace('.html', '')).querySelector('main')!.text), f).toContain('Revision 2');
    }
    const d = doc(fixture, 'builds/marine-engine/revisions');
    expect(d.querySelectorAll('main h2').map((h) => h.text)).toEqual(expect.arrayContaining(['Revision 2', 'Revision 1']));
    for (const t of ['February 3, 2026', 'C1: Clearer.']) expect(d.querySelector('#r2')!.text).toContain(t);
    expect(words(doc(fixture, 'builds/type4-guide').querySelector('main')!.text)).toContain('Revision 1 (draft)');
    expect(existsSync(join(fixture, 'builds/marine-engine/marine-engine-r2.zip'))).toBe(true);
  });
  it('have no empty pages', () => {
    for (const p of ['diagrams', 'look-out-for']) expect(existsSync(join(fixture, `builds/twin-engine/${p}.html`)), p).toBe(false);
  });
  it('download without private paths', () => {
    const zip = unzipSync(new Uint8Array(readFileSync(join(fixture, 'builds/type4-guide/type4-guide-r1-draft.zip'))));
    expect(Object.keys(zip).sort()).toEqual(['LICENSE', 'README.txt', 'assets.json', 'assets/cover.svg', 'assets/nut-pattern.svg', 'build.json', 'sources.json', 'steps.json', 'values.json'].map((f) => `type4-guide/${f}`));
    expect(strFromU8(zip['type4-guide/sources.json'])).not.toContain('localFile');
    for (const f of files(fixture)) expect(readFileSync(join(fixture, f), 'utf8'), f).not.toContain('/somewhere/private');
    for (const t of ['CC BY-SA 4.0', ...DISCLAIMER]) expect(strFromU8(zip['type4-guide/README.txt'])).toContain(t);
    for (const p of DISCLAIMER) expect(readFileSync('README.md', 'utf8')).toContain(p);
  });
});

it('src/ has no form fields, no saved data and nothing about one build', () => {
  for (const f of readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((x) => /\.(ts|astro|css)$/.test(x))) {
    expect(readFileSync(join('src', f), 'utf8'), f).not.toMatch(/<input|<textarea|<select|localStorage|1776|vw-type/);
  }
});

describe('builds made from a guide', () => {
  const G = 'builds/type4-guide';
  const page = () => doc(fixture, `${G}/built/tester`);
  it('has a page for each build: its label, the guide revision it followed, and what it did', () => {
    const d = page();
    expect(d.querySelector('h1')!.text).toBe("A test builder's build");
    expect(words(d.querySelector('.built-revision')!.text)).toMatch(/^Followed revision 1 of this guide/);
    const tweak = d.querySelector('.built-tweaks li')!;
    expect(tweak.querySelector('a.built-step')!.getAttribute('href')).toBe(`/${G}/step/C2`);
    expect(words(tweak.text)).toMatch(/Fitted a made-up spacer/);
    const parts = d.querySelectorAll('.built-parts tr').map((r) => words(r.querySelectorAll('th, td').map((c) => c.text).join(' ')));
    expect(parts.some((r) => r.startsWith('P1 Case') && r.includes('A made-up case, number 000-000'))).toBe(true);
    expect(parts.some((r) => r.startsWith('X1 Spacer'))).toBe(true);
    const values = d.querySelectorAll('.built-values p, .built-values tr').map((r) => words(r.querySelectorAll('th, td').map((c) => c.text).join(' ') || r.text)).join('\n');
    expect(values).toMatch(/one builder's record, not the guide/);
    expect(values).toMatch(/T2 Head nuts .*Decision/);
    expect(values).toMatch(/M1 .*Measured/);
    const img = d.querySelector('.built-photos img')!;
    expect(img.getAttribute('src')).toBe(`/${G}/built/tester/photos/oil-pump.jpg`);
    expect(img.getAttribute('alt')).toBe('A made-up photo of an oil pump');
    expect(existsSync(join(fixture, G, 'built/tester/photos/oil-pump.jpg'))).toBe(true);
  });
  it('puts what the engine is installed in at the top, with its pictures, and renderings say so', () => {
    const d = page();
    const top = d.querySelector('.built-installed')!;
    expect(top.querySelector('h2')!.text).toBe('The van');
    expect(top.querySelectorAll('p').map((p) => words(p.text))).toEqual(['A made-up van for testing. Every bolt is made up.', 'It has made-up brakes.']);
    const fig = top.querySelector('figure')!;
    expect(fig.querySelector('img')!.getAttribute('src')).toBe(`/${G}/built/tester/photos/van.jpg`);
    expect(fig.querySelector('img')!.getAttribute('alt')).toBe('A made-up rendering of a van');
    expect(words(fig.querySelector('figcaption')!.text)).toBe('Rendering. With made-up trim.');
    expect(existsSync(join(fixture, G, 'built/tester/photos/van.jpg'))).toBe(true);
    // Click a picture to see it full size.
    expect(fig.querySelector('a.zoom')!.getAttribute('href')).toBe(`/${G}/built/tester/photos/van.jpg`);
    expect(d.querySelector('.built-photos a.zoom')!.getAttribute('href')).toBe(`/${G}/built/tester/photos/oil-pump.jpg`);
    // It comes before the engine, which gets its own heading, and its pictures aren't shown again.
    const html = d.toString();
    expect(html.indexOf('built-installed')).toBeLessThan(html.indexOf('A made-up build for testing'));
    expect(d.querySelectorAll('h2').map((h) => h.text)).toContain('The engine');
    expect(d.querySelectorAll('.built-photos img').map((i) => i.getAttribute('src'))).toEqual([`/${G}/built/tester/photos/oil-pump.jpg`]);
  });
  it('says so when the guide has a newer revision than the build followed', () => {
    expect(page().querySelector('.built-newer')).toBeNull();
  });
  it('follows its guide: a draft guide keeps its builds out of search too', () => {
    expect(page().querySelector('meta[name=robots]')!.getAttribute('content')).toMatch(/noindex/);
  });
  it('lists the builds on the overview', () => {
    const cards = doc(fixture, G).querySelectorAll('#builds .built-card');
    expect(cards).toHaveLength(1);
    expect(cards[0].querySelector('a')!.getAttribute('href')).toBe(`/${G}/built/tester`);
    expect(cards[0].querySelector('img')!.getAttribute('src')).toBe(`/${G}/built/tester/photos/oil-pump.jpg`);
  });
  it("keeps what a build did on the build's own page: no guide page says it", () => {
    expect(words(page().querySelector('.built-tweaks')!.text)).toMatch(/Fitted a made-up spacer/);
    // The guide's pages: every step, category, and reference page, and the printable version.
    for (const [root, builds] of [[fixture, ['type4-guide']], [real, ['vw-air-cooled-1776', 'honda-cb360', 'isuzu-c240', 'yanmar-ysm12']]] as const) {
      for (const slug of builds) {
        const dir = join(root, 'builds', slug);
        const pages = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html') && !f.startsWith('built') && f !== 'revisions.html');
        expect(pages.length, slug).toBeGreaterThan(5);
        for (const f of pages) {
          const main = parse(readFileSync(join(dir, f), 'utf8')).querySelector('main')!;
          expect(main.querySelector('a[href*="/built/"]'), `${slug}/${f}`).toBeNull();
          expect(words(main.text), `${slug}/${f}`).not.toMatch(/From the builds|maintainer|Fitted a made-up spacer/);
        }
      }
    }
  });
  it('has no builds section or menu link for a guide with no builds', () => {
    for (const slug of ['twin-engine', 'marine-engine']) {
      const d = doc(fixture, `builds/${slug}`);
      expect(d.querySelector('#builds'), slug).toBeNull();
      expect(d.querySelectorAll('.nav-group').some((g) => g.text === 'Builds'), slug).toBe(false);
    }
    const nav = doc(fixture, G).querySelector('.nav')!;
    expect(nav.querySelectorAll('.nav-group').some((g) => g.text === 'Builds')).toBe(true);
    expect(nav.querySelectorAll('a').find((a) => a.text === "A test builder's build")!.getAttribute('href')).toBe(`/${G}/built/tester`);
  });
  it("credits a build's sources on the guide's Sources page", () => {
    const links = doc(fixture, `${G}/sources`).querySelectorAll('.provided .sources a').map((a) => a.getAttribute('href'));
    expect(links).toContain('https://example.com/gasket');
  });
  it('says when a value comes from your own parts', () => {
    const row = doc(fixture, `${G}/torque`).querySelector('#T3')!;
    expect(words(row.text)).toMatch(/from your parts/);
    expect(row.querySelector('.badge-parts')!.text).toBe('From your parts');
    expect(words(doc(fixture, `${G}/step/C2`).querySelector('.field-torque')!.text)).toMatch(/T3 from your parts Pump nuts/);
  });
});
