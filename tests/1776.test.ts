import { expect, it } from 'vitest';
import { loadBuilds } from '../src/builds/load';
import { BuildLookup } from '../src/builds/lookup';

const b = new BuildLookup(loadBuilds('builds').find((x) => x.slug === 'vw-air-cooled-1776')!);
const ids = (letter: string, n: number) => Array.from({ length: n }, (_x, i) => `${letter}${i + 1}`);

it('has every step, value, part and diagram, in order', () => {
  expect(b.orderedSteps()).toHaveLength(43);
  expect(b.values.torque.map((t) => t.id)).toEqual(ids('T', 20));
  expect(b.values.measurements.map((m) => m.id)).toEqual(ids('M', 11));
  expect(b.values.sealant.map((s) => s.id)).toEqual(ids('S', 12));
  expect(b.build.sheet.map((p) => p.id)).toEqual(ids('P', 20));
  expect(b.diagrams().map((d) => d.number)).toEqual(Array.from({ length: 32 }, (_x, i) => i + 1));
});

it('says which steps come first', () =>
  expect(Object.fromEntries(b.full.steps.filter((s) => s.requires).map((s) => [s.id, s.requires]))).toEqual({ C6: ['C5'], C7: ['C6'], H1: ['C7'], J2: ['J1'] }));

it('fits the crank nose parts in order, and only bearing #2 is split', () => {
  const nose = b.step('B1')!.procedure.slice(2).join(' ');
  const order = ['#3 main bearing', 'timing gear', 'full-circle spacer', 'distributor drive gear', 'snap ring', '#4 main bearing', 'oil slinger'].map((t) => nose.indexOf(t));
  expect(order.every((i) => i >= 0)).toBe(true);
  expect(order).toEqual([...order].sort((p, q) => p - q));
  expect(b.step('B4')!.procedure.join(' ')).toContain('full-circle bearings (#1, #3 and #4; only #2 is split)');
});

it('wires the alternator by its own terminals, not the old generator letters', () => {
  const wiring = b.plain(b.step('K1')!.procedure.join(' '));
  expect(wiring).toContain("large red wire that was on the generator's D+ goes to the alternator's B+");
  expect(wiring).toContain("small green wire that was on the generator's DF goes to the alternator's D+");
  expect(b.step('K2')!.procedure.join(' ')).toMatch(/terminal 30.*terminal 50/s);
});

it('gives the same settings in the reference as in the steps', () => {
  const numbers = (s: string) => b.plain(s).replace(/\[[^\]]*\]/g, '').replace(/\b[A-Z]\d+\b/g, '').match(/\d*\.?\d+(?:,\d{3})*/g) ?? [];
  for (const s of b.build.conventions.setup!) {
    const step = b.step(/See \{([A-Z]\d+)\}/.exec(s.text)![1])!;
    const inStep = numbers([...step.procedure].join(' '));
    for (const n of numbers(s.text)) expect(inStep, `${s.label}: ${n}`).toContain(n);
  }
});

it('warns about dropping the distributor drive washers, in the step and on the look out for page', () => {
  const note = b.build.notes![0].groups[0].items.join(' ');
  for (const text of [b.step('J1')!.gotchas!.join(' '), note]) {
    expect(text).toContain('tear the case back open');
    expect(text).toContain('{src:paruzzi-drive-shaft-video}');
  }
});

it('sets the valves in the top end without parts that go on later, and checks them again before the first start', () => {
  const set = b.step('C9')!.procedure.join(' ');
  expect(set).not.toMatch(/rotor/);
  expect(set).toContain('Jumping ahead: fit the crank pulley now');
  expect(b.step('C5')!.procedure[0]).toContain('Jumping ahead');
  expect(set).toContain('{J4}');
  const covers = b.step('J4')!.procedure;
  const at = (s: string) => covers.findIndex((x) => x.includes(s));
  expect(at('{M9}')).toBeGreaterThan(-1);
  expect(at('Install the valve covers with')).toBeGreaterThan(at('{M9}'));
  expect(b.step('L2')!.procedure.join(' ')).not.toMatch(/covers off/);
});

it('does every category, and nothing is skipped', () => {
  for (const c of b.categories()) expect(c.steps.length + c.elsewhere.length, c.name).toBeGreaterThan(0);
  expect(b.categories().find((c) => c.name === 'Cam and timing')).toMatchObject({ steps: [], elsewhere: [{ id: 'B1' }, { id: 'B6' }, { id: 'C8' }, { id: 'C9' }] });
});

it('keeps prep general: the crank and rods are in the bottom end', () => {
  expect(JSON.stringify(b.step('A1'))).not.toMatch(/crank|rod/i);
  expect(b.step('B1')!.procedure[0]).toContain('Blow out every crank oil passage');
  expect(b.step('B2')!.procedure[0]).toContain('rod caps match the rods by number');
});

it('leaves the valve covers off until the valves and distributor are set', () => {
  expect(b.step('C8')!.procedure.join(' ')).toContain('Leave the valve covers off for now. They go on in {J4}.');
  expect(b.step('J1')!.procedure[0]).toContain('valve covers are still off');
  expect(b.step('J4')!.procedure[0]).toContain('left off since {C8}');
});

const maintainer = () => b.builds().find((x) => x.id === 'maintainer')!;
const PRODUCTS = /Engle|W100|Schadek|98-1952-B|98-1334-B/;

it("has the stock strainer and no oil filter on the maintainer's build, and keeps the pump outlet open", () => {
  expect(maintainer().built.tweaks.find((t) => t.step === 'B3')!.text).toContain('no oil filter');
  expect(b.step('B3')!.procedure.join(' ')).toContain('the oil pump outlet port in the pump bore must be open');
  expect(JSON.stringify(b.step('L4'))).not.toMatch(/filter/i);
});

it('reads as a recipe for any 1776: no step, value, part, or note names the products one build used', () => {
  const values = [...b.values.torque, ...b.values.measurements].map((v) => ({ ...v, sources: undefined }));
  const text = JSON.stringify([b.full.steps, values, b.build.sheet, b.build.notes, b.build.summary, b.build.conventions]);
  expect(text).not.toMatch(PRODUCTS);
  expect('thisBuild' in b.build).toBe(false);
});

it("has no builder's decisions or skipped checks left in the recipe", () => {
  const statuses = [...b.values.torque, ...b.values.measurements].map((v) => `${v.id} ${v.status}`);
  expect(statuses.filter((s) => / (decision|not-checked)$/.test(s))).toEqual([]);
  expect(b.values.measurements.find((m) => m.id === 'M9')!.status).toBe('from-your-parts');
  expect(b.values.measurements.find((m) => m.id === 'M5')!.status).toBe('from-your-parts');
});

it("cites VW's own workshop data, from OACDP, with the page", () => {
  const src = b.source('vw-workshop-data-1969')!;
  expect(src).toMatchObject({ type: 'manual', url: 'http://oacdp.org/wog69.html' });
  const cites = (v: object) => ('sources' in v ? (v.sources as { id: string; at?: string }[] | undefined) : undefined)?.find((s) => s.id === 'vw-workshop-data-1969');
  expect(b.torque('T7')).toMatchObject({ status: 'sourced', final: { value: '217', unit: 'ft-lb' } });
  expect(cites(b.torque('T7')!)!.at).toBe('p.42 to 43');
  for (const id of ['M3', 'M4', 'M7']) {
    const m = b.measurement(id)!;
    expect(m.status, id).toBe('sourced');
    expect(cites(m)!.at, id).toMatch(/^p\.1[46]/);
  }
  expect(b.measurement('M3')!.target).toEqual({ range: ['.0008', '.0027'], unit: 'in' });
  for (const id of ['T1', 'T2', 'T4', 'T8', 'T9', 'T17', 'T18', 'T20']) expect(cites(b.torque(id)!), id).toBeDefined();
  expect(b.providers().find((g) => g.id === 'oacdp')!.url).toBe('http://oacdp.org');
});

it("has the maintainer's build, with the products, every part, and the moved values", () => {
  const m = maintainer();
  expect(m.built.label).toBe("The maintainer's build");
  expect(m.built.guideRevision).toBe(5);
  expect(JSON.stringify(m.built)).toMatch(/Engle W100/);
  for (const name of ['Engle', 'W100', 'Schadek', '98-1952-B', '98-1334-B']) expect(JSON.stringify(m.built)).toContain(name);
  expect(m.built.parts.map((p) => p.id).filter((id) => id.startsWith('P'))).toEqual(ids('P', 20));
  expect(m.built.values.map((v) => v.id).sort()).toEqual(['M2', 'M3', 'M4', 'M5', 'M7', 'M9', 'M11', 'T2', 'T7'].sort());
  const v = (id: string) => m.built.values.find((x) => x.id === id)!;
  expect(v('T2')).toMatchObject({ status: 'decision', value: { value: '25', unit: 'ft-lb' } });
  expect(v('T7')).toMatchObject({ status: 'decision', value: { value: '220', unit: 'ft-lb' } });
  expect(v('M9')).toMatchObject({ status: 'decision', value: { value: '.002', unit: 'in' } });
  expect(v('M2')).toMatchObject({ status: 'measured', result: { value: '.045', unit: 'in' } });
  expect(v('M11')).toMatchObject({ status: 'decision', value: { text: 'about 8.0:1' } });
  // The compression matches the bore, stroke, deck height, and chamber the build gives.
  const area = 0.7854 * 9.05 ** 2;
  const top = 56 + area * 0.045 * 2.54;
  expect(((area * 6.9 + top) / top).toFixed(1)).toBe('8.0');
  expect(m.built.summary).toContain('About 8.0:1 compression');
  expect(m.built.summary).toContain('Planned for later: dual carburetors and a freer exhaust');
  const tweak = (id: string) => m.built.tweaks.find((x) => x.step === id)!.text;
  expect(tweak('C2')).toContain('put back on');
  expect(JSON.stringify(m.built)).not.toMatch(/no gapping|rings c[oa]me installed/);
  expect(tweak('C3')).toMatch(/\.045" on all four cylinders/);
  expect(tweak('C8')).toMatch(/\.060" of rocker stand shims/);
  expect(JSON.stringify(m.built)).not.toMatch(/deck isn't measured yet|may be short/);
  for (const id of ['M3', 'M4', 'M5', 'M7']) expect(v(id).status).toBe('not-checked');
  expect(m.built.sources.map((s) => s.id)).toContain('ss-aircooled-w100');
  expect(b.full.sources.map((s) => s.id)).not.toContain('ss-aircooled-w100');
});

it('puts the crank pulley on its key with its washer and bolt, and the shims on the alternator pulley', () => {
  const i1 = b.step('I1')!;
  const text = [...i1.parts, ...i1.procedure, ...i1.checks].join(' ');
  expect(text).toContain('The crank pulley goes on the crank nose over its woodruff key, then its washer and bolt.');
  expect(text).toContain('The crank nose has no seal');
  expect(text).toContain('Shims between the alternator pulley halves set the tension.');
  expect(text).not.toMatch(/(?<!alternator )pulley nut/);
});

it('finds the top by the valves and a dowel, and can set lash on one side at once', () => {
  const c9 = b.step('C9')!.procedure.join(' ');
  expect(c9).toContain('put a wooden dowel through the spark plug hole');
  expect(c9).toContain('all four valves on that side are closed');
});

it('warns about solid rocker shaft shimming, stand shims, and the shorter fuel pump drive rod', () => {
  const c8 = b.step('C8')!;
  expect(c8.procedure.join(' ')).toContain('no side-to-side play, with each rocker still lined up');
  expect(c8.parts.join(' ')).toContain('Rocker stand shims');
  expect(c8.procedure.join(' ')).toContain('Lash caps sit on top of the valve tips, so they take up lash.');
  expect(b.step('J2')!.gotchas!.join(' ')).toContain('take a shorter drive rod');
});

it('reads the crank key: left for #1 and #3 TDC, right for #2 and #4, up for the timing marks, down for one whole side', () => {
  const c9 = b.step('C9')!;
  const text = c9.procedure.join(' ');
  expect(text).toMatch(/At #1 and #3 TDC the key points left, at 9 o'clock, toward cylinder 4/);
  expect(text).toMatch(/At #2 and #4 TDC it points right, at 3 o'clock, toward cylinder 2/);
  expect(text).toMatch(/straight up, at 12 o'clock on the case seam: the timing marks line up/);
  expect(b.step('B6')!.procedure.join(' ')).toMatch(/woodruff key points straight at the top of the case/);
  expect(text).toMatch(/straight down, at 6 o'clock on the case seam: all 4 valves closed on one side\. This is not TDC/);
  expect(text).toMatch(/Always check that all four rockers on that side have play/);
  // Left and right match the guide's own cylinder numbering: 4 is left and 2 is right at the pulley end.
  expect(b.build.conventions.cylinderNumbering).toMatch(/2 right at the pulley end.*4 left at the pulley end/);
  expect(c9.assets).toContain('crank-key-tdc');
});

it('leaves the choice of cylinder deflectors or cool tins to the reader', () => {
  const c5 = b.step('C5')!;
  expect(c5.procedure.join(' ')).toContain('the standard lower deflectors or cylinder cool tins, whichever you use');
  expect(JSON.stringify([b.full.steps, b.build.sheet, b.build.notes])).not.toMatch(/leave those out|are left out|in place of the standard lower/);
});

it('credits forum posts to the site, not to the poster by name', () => {
  // Published revisions can't change, so they're left out.
  const { revisions, ...build } = b.build;
  const text = JSON.stringify([build, b.full.steps, b.values, b.full.sources, b.full.assets, maintainer().built]);
  expect(text).not.toMatch(/candelaria/i);
  expect(JSON.stringify(revisions.filter((r) => r.number > 14))).not.toMatch(/candelaria/i);
  expect(b.step('C8')!.procedure.join(' ')).toContain('A poster on TheSamba puts one small bubble level');
});

it('says what the small head deflector tins are, where they go, and shows it', () => {
  const f1 = b.step('F1')!;
  expect(f1.parts.join(' ')).toContain('one for each head');
  expect(f1.procedure.join(' ')).toMatch(/underside of each head, in the middle/);
  expect(f1.procedure.join(' ')).toMatch(/slot for the thermostat rod goes on the 1 and 2 side/);
  expect(f1.assets).toEqual(['head-deflector']);
  expect(b.step('C7')!.procedure[0]).toContain('{F1}');
  expect(f1.procedure[0]).toContain('New heads come without them');
  const save = 'Save your old head studs and small head deflector tins, even if you intend to scrap the heads.';
  for (const where of [b.step('A1')!.procedure, f1.gotchas, b.build.notes]) expect(JSON.stringify(where)).toContain(save);
});

it('sends the reader to their cam instructions for the break-in, with typical figures', () => {
  const l3 = b.step('L3')!.procedure.join(' ');
  expect(l3).toContain("Follow your cam maker's break-in instructions");
  expect(l3).toContain('seat the cam and lifters');
  expect(l3).toContain('20 minutes at 1,500 to 2,000 rpm');
  expect(l3).toMatch(/no idling/i);
  expect(JSON.stringify([b.full.steps, b.build.notes])).not.toMatch(/20 to 30 minutes|1,500 to 2,500 rpm/);
});

it('does the mock-up with the rings off the pistons', () => {
  expect(b.step('C2')!.procedure[0]).toContain('leave the rings off');
  const c3 = b.step('C3')!.procedure;
  const off = c3.findIndex((l) => l.startsWith('Do the mock-up with the rings off the pistons.'));
  expect(off).toBeGreaterThan(-1);
  expect(off).toBeLessThan(c3.findIndex((l) => l.startsWith('With no base shims, set each cylinder on the case dry')));
});

it('puts the relief piston in closed end first, with the spring on its rim', () => {
  const b3 = b.step('B3')!.procedure.join(' ');
  expect(b3).toContain('The closed end goes in first');
  expect(b3).toContain('the spring sits on the rim of the open end');
  expect(b3).not.toMatch(/either end/);
});

it('says which cam bearing shell the maintainer filed the tang off', () => {
  const b4 = maintainer().built.tweaks.find((t) => t.step === 'B4')!.text;
  expect(b4).toContain('The tang was filed off the plain shell');
  expect(b4).toContain('the thrust shell kept its tang in the notched half');
});

it("puts the car at the top of the maintainer's build, with its renderings and no prices", () => {
  const m = maintainer();
  const car = m.built.installedIn!;
  expect(car.name).toMatch(/1969 Beetle/);
  const about = car.about.join(' ');
  for (const words of ['stripped down to the tunnel', 'full restoration', 'floor pans were welded in', 'steering box was rebuilt', 'inside the tunnel', 'every bolt', 'Every bearing is new', 'disc brakes', 'patina']) expect(about).toContain(words);
  // It says what was done, not whose products: no brands, part numbers, or prices.
  expect(about).not.toMatch(/Eastwood|EMPI|urethane|\d{2}-\d{4}|\$/);
  expect(car.pictures).toEqual(['car-black-render', 'car-black-drawing', 'car-chrome-render', 'car-chrome-drawing']);
  for (const id of car.pictures!) expect(m.photos.find((p) => p.id === id)!.type).toBe('render');
});

it('puts the alternator stand and oil deflector plate on before the shroud, and warns about fitting the plate the wrong way', () => {
  const f = b.build.categories.F.steps!;
  expect(f.indexOf('F5')).toBeGreaterThan(f.indexOf('F3'));
  expect(f.indexOf('F5')).toBeLessThan(f.indexOf('F4'));
  const stand = b.step('F5')!;
  const text = b.plain(stand.procedure.join(' '));
  const order = ['gasket', 'oil deflector plate', 'alternator stand', 'spring washers'].map((w) => text.indexOf(w));
  expect(order.every((i) => i >= 0)).toBe(true);
  expect(order).toEqual([...order].sort((p, q) => p - q));
  expect(stand.torque!.ids).toEqual(['T15']);
  expect(stand.gotchas!.join(' ')).toMatch(/wrong way.*Louvers down, open edges toward cylinders 1 and 2/s);
  expect(stand.procedure.join(' ')).toMatch(/louvers pointing down into the case.*curved edges are on the left.*open edges are on the right, toward cylinders 1 and 2/s);
  expect(JSON.stringify([stand, b.full.assets])).not.toMatch(/CCC|Mid America/);
  expect(stand.assets).toEqual(['alternator-stand-stack', 'oil-deflector-plate']);
  expect(stand.procedure.join(' ')).toContain('{src:vw-parts-list-1973|vol. 1, p.19 to 20}');
  expect(b.step('F4')!.procedure.join(' ')).not.toMatch(/deflector plate|alternator stand,/);
  expect(b.step('E2')!.procedure.join(' ')).toContain('{F5}');
});

it('fits the alternator with its cooling slots down, from the Intereurope manual', () => {
  const f4 = b.step('F4')!;
  expect(f4.procedure.join(' ')).toContain('cooling slots facing down. {src:intereurope-manual|p.22, fig. A.59}');
  expect(f4.assets).toEqual(['alternator-fan-stack']);
});

it('sets the belt with the pulley shims and checks it by thumb, from the Intereurope manual', () => {
  const m = b.values.measurements.find((x) => x.id === 'M10')!;
  expect(m).toMatchObject({ check: 'Fan belt deflection', target: { value: '.6', about: true, unit: 'in' }, status: 'sourced' });
  expect('sources' in m && m.sources).toEqual([{ id: 'intereurope-manual', at: 'p.9', says: 'about 15 mm (0.6") with a thumb halfway between the two pulleys' }]);
  const i1 = b.step('I1')!;
  expect(i1.measurements!.ids).toEqual(['M10']);
  expect(i1.assets).toEqual(['belt-shims']);
  expect(b.plain(i1.procedure.join(' '))).toMatch(/Take shims out from between the pulley halves to tighten the belt.*Spare shims go under the alternator pulley nut/s);
  expect(b.full.sources.find((s) => s.id === 'intereurope-manual')!.url).toBe('https://www.thesamba.com/vw/archives/manuals/1968_intereurope_manual.php');
});

it('connects the crankcase breather with the air cleaner, and allows J-tubes in place of heater boxes', () => {
  expect(b.build.categories.G.steps).toEqual(['G1', 'G2']);
  expect(b.plain(b.step('G2')!.procedure.join(' '))).toContain('breather hose');
  expect(b.step('H1')!.procedure.join(' ')).toContain('J-tubes');
});

it("notes the heater delete on the maintainer's build", () => {
  expect(maintainer().built.tweaks).toContainEqual({ step: 'H1', text: 'Heater delete: J-tubes, no heater boxes.' });
});

it("lists the maintainer's air cleaner, exhaust, and alternator kit parts", () => {
  const parts = maintainer().built.parts;
  const spec = (id: string) => parts.find((p) => p.id === id)!.spec;
  expect(spec('P20')).toMatch(/9194.*113101221B.*9057.*9058.*11\.3x912.*111903131A.*9191.*111198123A/s);
  expect(parts.find((p) => p.id === 'X5')).toMatchObject({ item: 'Air cleaner', spec: expect.stringContaining('JBugs 9044') });
  expect(parts.find((p) => p.id === 'X6')).toMatchObject({ item: 'Exhaust', spec: expect.stringContaining('J-tubes 3357') });
  expect(parts.find((p) => p.id === 'X7')).toMatchObject({ item: 'Breather hose', spec: '1/2 inch ID fuel hose, clamped at both ends' });
});

it('explains rocker geometry and checks pushrod length before the pushrods go in', () => {
  const c8 = b.step('C8')!;
  const text = b.plain(c8.procedure.join(' '));
  for (const s of ['What rocker geometry is', 'Why it matters', 'parallel with the valve tip', 'half of total valve lift']) expect(text).toContain(s);
  expect(text.indexOf('adjustable pushrod')).toBeGreaterThan(-1);
  expect(text.indexOf('adjustable pushrod')).toBeLessThan(text.indexOf('Lube the ends of your pushrods'));
  expect(c8.procedure.join(' ')).toContain('{src:samba-rocker-geometry|p.2}');
  expect(c8.tools.join(' ')).toMatch(/Adjustable pushrod.*Dial indicator/s);
  expect(c8.assets).toEqual(['rocker-geometry', 'rocker-witness']);
  const m8 = b.values.measurements.find((m) => m.id === 'M8')!;
  expect(m8.status).toBe('sourced');
  expect(m8.target).toEqual({ text: 'end of the adjuster screw parallel with the valve tip at half of total valve lift' });
});

it('says what valve lash is', () => expect(b.plain(b.step('C9')!.procedure[0])).toMatch(/^Valve lash is the small gap between the adjuster screw and the valve tip/));

it('explains what deck height is, why it sets compression, and what to aim for', () => {
  const c3 = b.step('C3')!;
  const text = b.plain(c3.procedure.join(' '));
  for (const s of ['What deck height is', 'What compression you want, and why', 'Your cam changes the answer', 'lower limit', 'upper limit', 'How to work out the compression', 'lower compression']) expect(text).toContain(s);
  expect(c3.procedure.join(' ')).toContain('{src:jbugs-engine-calculator}');
  expect(c3.procedure.join(' ')).toContain('{src:intereurope-manual|p.26}');
  expect(c3.measurements!.ids).toEqual(['M2', 'M11']);
  const m11 = b.values.measurements.find((m) => m.id === 'M11')!;
  expect(m11).toMatchObject({ check: 'Compression ratio', status: 'sourced', target: { text: 'about 8:1 to 8.5:1, for a mild street engine on pump gas' } });
  expect(c3.procedure.join(' ')).not.toMatch(/7\.8/);
  expect(JSON.stringify(c3)).not.toContain('Never go below .045');
  expect(c3.goal).toContain('compression');
  expect(b.values.measurements.find((m) => m.id === 'M2')).toMatchObject({ status: 'sourced', target: { range: ['.040', '.060'], unit: 'in' } });
});

it('points welded pushrod tube seams up, from the Intereurope manual', () =>
  expect(b.step('C6')!.procedure.join(' ')).toContain('point it up, toward the head. {src:intereurope-manual|p.17}'));

it('seals the cylinder base with silicone, each shim on both sides', () => {
  const s4 = b.values.sealant.find((s) => s.id === 'S4')!;
  expect(s4.product).toBe('Silicone, such as Permatex Ultra Grey');
  expect(s4.how).toContain('Silicone is commonly used at the cylinder base.');
  expect(s4.how).toContain('coat each shim on both sides');
  expect(s4.how).toContain('{src:intereurope-manual|p.19}');
});
