# OpenSourceWrench: the build format and the site

What the site is, the format every build follows, and the rules that keep the numbers right.

## 1. What we're making and why

A read-only site of engine builds, across makes, where every build follows the same format. It starts with one: the VW: Air Cooled 1776.

Decided:

- The site is called OpenSourceWrench, at `opensourcewrench.com`.
- The site is read-only. Nothing is typed in or saved.
- The home page is an index of all the builds.
- **The key piece is the format: an interface that each build implements.** It is JSON plus assets. Every build has the same 12 categories: prep, bottom end, top end and so on, to wrap up.
- Builds share the format, not the steps. Across engines there isn't much in common beyond general work such as cleaning the parts and taking inventory.
- Other builds come later, and not only VWs: see the list in 3.8.
- Built with Astro. MIT for the code, CC BY-SA 4.0 for the builds.
- Once it's public, anyone can clone, fork and download all of this repo. People who don't use git can download a build from the site.
- Donations through Buy Me a Coffee to start.

It has failed, even if it runs, when:

- a torque or clearance from one build can show up in another;
- a fresh clone needs anything private to run the site or add a build;
- adding a build means changing site code;

## 2. Approaches

1. **JSON and assets per build, on a new Astro site.** Picked. Every page is real HTML, which search engines and link previews read easily, and a read-only site needs almost no browser code. The cost is that long procedures are less pleasant to edit by hand in JSON.
2. **The same JSON on a Vite and React site.** Less work, but its pages are built in the browser, which is weaker for search.
3. **One markdown file per build.** Easy to write, but the parser guesses structure from headings, and numbers sit inside sentences where they can't be checked.

## 3. The build format

### 3.1 Files

```
builds/
  build.schema.json            generated, never edited by hand
  vw-air-cooled-1776/            the folder name is the build's slug and its URL
    build.json                 identity, parts, the 12 categories, notes
    steps.json                 every step
    values.json                torque, measurements, sealant and lube
    sources.json               where the numbers come from
    assets.json                list of pictures and diagrams
    assets/                    the files themselves
    purchased.json             optional: everything bought
```

Adding a build means adding a folder. No site code changes.

An engine that's planned but not written yet is a folder with only `stub.json` (its name and one picture) and that picture in `assets/`. It shows on the home page under "Coming soon", with no pages of its own.

### 3.2 Every build has all 12 categories

This is the heart of the format. The categories, their letters, names and order are the same for every engine. F is always cooling. **Following A to L is the build order.**

| Category | Covers |
|---|---|
| A Prep | Cleaning, inspection, measuring, inventory, machine work |
| B Bottom end | Case or block, crank, rods, main bearings, flywheel, crank balancer. A clutch or gearbox only when it's built into the engine |
| C Top end | Cylinders, heads, valves |
| D Cam and timing | What drives the cam: a timing belt, a chain or gears. Front cover |
| E Lubrication | Oil pump, cooler, relief valves, sump, filter |
| F Cooling | Tin, fan and shroud; water pump, thermostat and radiator; raw water pump and heat exchanger on a marine engine |
| G Fuel and intake | Carburetor or injection, manifold, fuel pump; injection pump, injectors and injection timing on a diesel |
| H Exhaust | Headers or manifold, muffler |
| I Belts and pulleys | The belts that turn the alternator, water pump or fan, with their pulleys, brackets and tension |
| J Ignition | Distributor or coils, plugs, wires, timing |
| K Electrical | Charging, starting, wiring; glow plugs on a diesel |
| L Wrap up | Final checks, first start, break in |

All 12 must be in `build.json`. Each one does one of these, and an engine does it however it needs to:

- **Has steps.** It can also list steps from other categories that belong to it, in `doneIn`.
- **Is done in other categories,** with only `doneIn`. On the 1776, D is done in B1, B6, C8 and C9.
- **Is skipped,** with the reason in `skip`. A diesel skips J. It stays in the menu, marked as skipped, so nobody thinks it was forgotten.

Rules for where a step goes:

- A step goes in the category you're working on when you do it, even if the part belongs to another one. On the 1776 the cylinder cool tins go on before the pushrod tubes, so they're in C, and F lists them in `doneIn`. Pistons are in C on the 1776 and in B on a V8.
- The order doesn't have to be perfect, but it has to be explicit. When you do something early, the step says "Jumping ahead" and why. The later step says it may already be done.
- Power steering and air conditioning belong to the car, so they're left out.

### 3.3 What a build and a step must have

Every build has its identity, a cover picture, parts, conventions, all 12 categories, torque, measurements, sealant and sources. Notes, a gallery and a purchased list are optional.

Every step has parts, tools, a procedure and checks. An empty list of parts or tools means none, and the site says "None". Torque, measurements, sealant, gotchas and pictures are there when they apply. Every part in the parts list is used in at least one step.

A build is about one exact engine, wherever it's used. If the same engine goes in a boat, a forklift and a jeepney, it's one build, and the steps that differ say which one they're for.

### 3.4 The interface

This is the contract. Implement it as Zod schemas in `src/builds/schema.ts`, get the TypeScript types from them, and generate `build.schema.json` from them so other agents and editors can check a build.

```ts
type CategoryId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K' | 'L';

/** Plain text that may hold references, see 3.5. No HTML or markdown. */
type Text = string;

/** A decimal exactly as the source prints it: "24", ".0016". A string, so no digits are lost. */
type Decimal = string;

// ---------- build.json ----------
interface Build {
  formatVersion: 3;
  revisions: Revision[];               // newest first, see 3.9
  summary: Text;
  engine: {                            // manufacturer and name make the build's name: "VW: Air Cooled 1776"
    manufacturer: string;              // who made the engine, "VW"
    name: string;                      // "Air Cooled 1776". Details such as dual port go in summary.
    family: string;                    // "vw-type1", "vw-type4", "porsche-914-6"; see 3.6
    displacementCc: number;
    cylinders: number;
    code?: string;                     // engine or case code, "AS41"
  };
  cover: string;                       // asset ID
  gallery?: { heading: string; assets: string[] }[];
  conventions: {
    torqueUnit: 'ft-lb' | 'Nm';
    lengthUnit: 'in' | 'mm';
    cylinderNumbering: Text;
    firingOrder: string;
    orientation: Text;                 // what front, rear, left and right mean
    setup?: { label: string; text: Text }[];  // settings people look up often: timing, plugs, valve lash
    assets?: string[];                 // asset IDs, such as a firing order diagram
    threads?: Text;                    // default thread condition for torque values
    rules?: Text[];                    // cleanliness, do the steps in order
  };
  sheet: Part[];
  categories: Record<CategoryId, Category>;
  notes?: Note[];
}

interface Part {
  id: string;                          // P1
  item: string;
  spec: Text;
  why?: Text;
}

interface Revision {
  number: number;
  date?: string;                       // YYYY-MM-DD, when it was published. None means a draft.
  changes: string[];
}

/** Needs steps, doneIn or skip. A skipped category has no steps or doneIn. */
interface Category {
  steps?: string[];                    // step IDs, in working order
  doneIn?: string[];                   // steps in other categories that belong here too
  skip?: Text;                         // why this engine skips it
  intro?: Text;
  assets?: string[];
}

interface Note {
  id: string;
  kind: 'look-out-for' | 'research';
  heading: string;
  intro?: Text;
  groups: { heading?: string; items: Text[] }[];
}

// ---------- steps.json: { "steps": Step[] } ----------
interface Step {
  id: string;                          // category letter and number: C5. Never renumbered.
  title: string;
  requires?: string[];                 // steps that must be done first
  goal?: Text;
  parts: Text[];                       // empty means none
  tools: Text[];                       // empty means none
  procedure: Text[];                   // one entry per action
  torque?: Refs;                       // T rows
  measurements?: Refs;                 // M rows
  sealant?: Refs;                      // S rows
  checks: Text[];                      // at least one
  ifItFails?: Text;
  gotchas?: Text[];
  assets?: string[];
}

interface Refs { ids: string[]; note?: Text }

// ---------- values.json ----------
interface Values { torque: Torque[]; measurements: Measurement[]; sealant: Sealant[] }

type Quantity =
  | { value: Decimal; range?: [Decimal, Decimal]; about?: boolean; unit: Unit }
  | { range: [Decimal, Decimal]; unit: Unit }
  | { text: string };                  // "snug", "hand tight"
type Unit = 'ft-lb' | 'Nm' | 'kg-m' | 'in' | 'mm';

/** Every value says where it stands. There is no "unknown". */
type Standing =
  | { status: 'sourced'; sources: SourceRef[] }                      // at least one source
  | { status: 'decision'; reason: Text; sources?: SourceRef[] }      // the builder chose it
  | { status: 'confirm'; confirm: Text; sources?: SourceRef[] }      // what still needs checking
  | { status: 'not-checked'; reason: Text }                          // measurements only
  | { status: 'from-your-parts'; fromYourParts: Text; sources?: SourceRef[] }; // the number comes from the reader's own parts

type Torque = {
  id: string;                          // T1
  fastener: string;
  thread?: string;
  stages?: ({ value: Decimal; note?: string } | { angle: Decimal; note?: string })[];
                                       // every pass in order; angle is degrees of extra turn.
                                       // If the last pass is a value, it equals final.
                                       // If it's an angle, final is { text } giving the whole sequence.
  final: Quantity;
  notes?: Text;
} & Standing;

type Measurement = {
  id: string;                          // M1
  check: string;
  target?: Quantity;                   // required unless not-checked
  limit?: Quantity;
  action?: Text;                       // how to measure, and what to do when it's out
} & Standing;

interface Sealant { id: string; location: string; product: string; how: Text }  // S1

// ---------- sources.json: { "sources": Source[] } ----------
interface Source {
  id: string;                          // "jbugs-crank-rods-video"
  title: string;
  type: 'manual' | 'parts-list' | 'part-maker' | 'vendor' | 'video' | 'forum' | 'builder';
  appliesTo: string[];                 // engine families, or ["any"]
  url?: string;
  edition?: string;
  localFile?: string;                  // path outside this repo; never shown or published
}

interface SourceRef {
  id: string;
  at?: string;                         // page, timestamp, figure
  says?: string;                       // the figure as that source prints it, in its own unit
}

// ---------- assets.json: { "assets": Asset[] } ----------
interface Asset {
  id: string;
  type: 'diagram' | 'photo' | 'drawing' | 'render';
  file: string;                        // relative to assets/
  alt: string;
  caption?: Text;
  number?: number;                     // diagrams only: "Diagram 4". Never reused or renumbered.
}

// ---------- purchased.json (optional) ----------
interface Purchased {
  sheet: { title: string; syncedOn: string; total?: string };
  rows: {
    category: string; part: string; partNumber: string; qty: string;
    price?: string; provider: string; notes?: string;
  }[];
}
```

```ts
// ---------- stub.json, for an engine that isn't written yet ----------
interface Stub {
  engine: { manufacturer: string; name: string };
  image: { file: string; alt: string };
}
```

Category letters stop at L so that step IDs can't collide with M (measurement), P (part), S (sealant) and T (torque).

### 3.5 References inside text

Text refers to values. It doesn't repeat them.

| Write | Reader sees |
|---|---|
| `{T1}` | 24 ft-lb (T1), linked |
| `{T1.stages}` | 15, 20, 24 ft-lb (T1), linked |
| `{T8.stage1}` | 7 ft-lb (T8), linked |
| `{M9}` | .004" (M9), linked |
| `{C5}` | C5, linked to the step |
| `{P4}`, `{S1}` | the item or location name, linked |
| `{diagram:cam-timing}` | Diagram 8, linked |
| `{src:intereurope-manual}` or `{src:intereurope-manual\|p.16}` | a source badge with its title and page |
| `{confirm:what to check}` | an amber CONFIRM badge |

Curly braces are required, so "M8 bolt" and "T4 engine" stay plain text. Guessing from the bare letters and numbers would break with those names. The word STOP in capitals still gets the red badge. Web addresses are linked.

### 3.6 Keeping numbers correct and separate

The checker in section 5 enforces these:

1. **IDs are looked up only inside the same build.** There are no shared values, defaults or fallbacks. `{T9}` in a build without a T9 is an error.
2. **A `sourced` value names at least one source, and every source it names must apply to the build's engine family** (or to `any`). A Type 1 torque list can't back a Type 4 value.
3. **Engine families are exact.** A 914 engine is `vw-type4` or `porsche-914-6`, never just "914".
4. **The source's own figure and unit stay in `says`.** The site doesn't convert units.
5. **The factory figure, the part maker's figure and the builder's choice stay separate.** The choice is the value, with status `decision`. The others go in `says`.
6. **Steps don't contain typed torque numbers.** They use references.
7. **A forum alone doesn't make a value `sourced`.** It needs at least one source of another type, such as a manual, parts list or part maker. Until then it's `confirm`, with the forum listed as a source. Forum posts often repeat each other, so five posts can be one number.

### 3.7 Worked example, from the 1776

These values are real. Source IDs are examples.

`values.json`, two torque rows and one measurement:

```json
{
  "torque": [
    {
      "id": "T1",
      "fastener": "Rod nuts, stock German rods (12-point)",
      "thread": "M9",
      "stages": [{ "value": "15" }, { "value": "20" }, { "value": "24" }],
      "final": { "value": "24", "unit": "ft-lb" },
      "status": "sourced",
      "sources": [
        { "id": "jbugs-crank-rods-video", "says": "15/20/24 for stock rods" },
        { "id": "dune-buggy-warehouse-torque", "says": "22 to 25" }
      ],
      "notes": "Builder's decision: blue thread locker, and peen as well if the rod nut has a peen notch."
    },
    {
      "id": "T7",
      "fastener": "Flywheel gland nut",
      "final": { "value": "220", "unit": "ft-lb" },
      "status": "decision",
      "reason": "Builder's decision: 220. Factory is 217 and JBugs quotes 235.",
      "notes": "Use a torque multiplier and the flywheel lock tool."
    }
  ],
  "measurements": [
    {
      "id": "M3",
      "check": "Rod bearing oil clearance",
      "status": "not-checked",
      "reason": "New bearings on the original crank."
    }
  ],
  "sealant": []
}
```

`steps.json`, one step:

```json
{
  "steps": [
    {
      "id": "C5",
      "title": "Cylinder cool tins",
      "goal": "EMPI cylinder cool tins installed. They cannot go in after the heads and pushrod tubes.",
      "parts": ["EMPI cylinder cool tins EM-008877B ({P14})"],
      "tools": ["Hand tools that fit the tin's fasteners"],
      "procedure": [
        "Jumping ahead: these are cooling tin, but they go on now, before the pushrod tubes. The rest of the tin is in {F1} to {F4}.",
        "Fit the EMPI cylinder cool tins (EM-008877B) under the cylinders on both sides. They replace the standard lower deflector tins, so leave those out."
      ],
      "checks": ["The tins are on both sides before any pushrod tube goes in."],
      "gotchas": [
        "STOP. Do not install pushrod tubes until the cool tins are on. This is the step most often forgotten. {src:jbugs-top-end-video}"
      ],
      "assets": ["deflector-tin"]
    }
  ]
}
```

C6 (pushrod tubes) then has `"requires": ["C5"]`, and C6 shows "Do first: C5".

### 3.8 Other builds, and how they fit

The starting menu we want is the VW 1776, a Honda K24, a Chevy small block, a Ford small block, a Yanmar YSM12 marine diesel, a Honda CB360 motorcycle twin and an Isuzu C240 diesel. The format was worked out against all seven. The six that aren't written yet are stubs.

Engines that may come later: a bigger VW Type 1 and a Porsche 914/6.

An engine gets pages only when it has a build folder that passes the checker.

A build is about an engine, not one car. There is nothing about the chassis, the body or a separate transmission. It has no personal notes or to-do lists, and says nothing about how far along anyone's own engine is.

What each one asks of the format:

- **A bigger Type 1:** same family and mostly the same steps, with its own values. Copy steps by hand and check each one.
- **The Chevy and Ford small blocks:** liquid-cooled pushrod V8s. Each name covers many displacements and several generations that don't share every value, so "small block" is too broad for a `family`. Pick the exact generation when the build starts.
- **The diesels:** no spark ignition and no carburetor, so J is skipped, with the reason. The injection pump, its timing and the injectors go in G, and glow plugs go in K.
- **The Yanmar:** the raw water side goes in F. The marine gear isn't part of the engine, so it's left out.
- **The CB360:** the engine only, not the whole bike. The clutch and gearbox are built into the engine, so they go in B.
- **The C240:** the same engine is in boats, forklifts and jeepneys, so it's one build without "marine" in the name. Cooling differs, so F says which steps are for a boat.
- **The K24:** a liquid-cooled four with chain-driven double overhead cams. Modern engines like this tighten some bolts to a torque and then by an angle, which is why `stages` allows `angle`. There are several K24 versions, so record the engine code.
- **The 914/6:** a Porsche flat six, family `porsche-914-6`, and not the Type 4 in the four-cylinder 914. It has chain-driven overhead cams in separate housings, so D and C differ from the VW's, but the categories still hold.

`cylinders` can be any number, and nothing in the site may assume four cylinders, air cooling, spark ignition or a car.

### 3.9 Revisions

Every guide has a revision number, so people can tell which copy they have.

- Each guide counts 1, 2, 3, with no gaps. The number is about that guide's content, not the site or the format. `formatVersion` is the format.
- `revisions` in `build.json` lists them, newest first:

  ```json
  "revisions": [
    { "number": 2, "changes": ["C8: say how to check coil bind."] },
    { "number": 1, "date": "2026-12-08", "changes": ["The first numbered revision."] }
  ]
  ```

- **A revision with a date is published and never changes again.** One without a date is a draft. Only the newest can be a draft. Revision 2 above is a draft.
- Any change to a guide's files needs a new revision, even a typo. The exceptions are `diagrams-src/`, which is code, and `built/`, which holds builds made from the guide, not the guide itself. Changes made before the next publish share one draft.
- Each change is one short line. Start it with the step, value or diagram it's about, such as `C8:`.
- From revision 1 on, the number of a step, value, part or diagram is never given to something else. A removed one leaves a gap, and the changes name it.

How it works:

1. Someone changes a guide and adds a line to the draft's `changes`. If there's no draft, they start one.
2. `npm run check:revisions` compares the guide with its published revisions. It fails if the guide changed without a draft, if a published revision was edited, if a date was typed in by hand, or if a number was dropped without a mention or used again. It runs on every pull request.
3. `npm run release` publishes the drafts: it adds today's date, commits that, and adds a git tag for each, such as `vw-air-cooled-1776-r2`. It doesn't push. To publish only some guides, name them: `npm run release -- vw-air-cooled-1776`.
4. The site is only published when `npm run check:revisions -- --published` passes, so it never shows unreleased changes to a released guide. A guide that has never been released can go on the site as a draft: every page of it says DRAFT at the top, it's tagged Draft on the home page, and it stays out of search and the sitemap until its first release.

The revision is under the guide's name on every page, at the top of the printable version, and in the zip's README and file name. Any old revision can be downloaded from GitHub by its tag.

### 3.10 Builds: real engines made from a guide

A guide is the recipe for an engine of its kind. A build is one real engine made from it: the parts its builder
chose, what they did differently at a step, their own calls, and photos. Each build is a folder in the guide's
`built/`, named with a permanent id. The maintainer's builds are `maintainer`.

```
builds/<slug>/built/<build-id>/
  build.json     label, guideRevision, summary, installedIn, cover, parts, tweaks, values, sources
  photos.json    each photo: id, file, type, alt, caption, and the step it shows
  photos/        .jpg or .webp, with no metadata
```

- `label` is a handle the builder picks, such as "The maintainer's build". Never a legal name.
- `guideRevision` is the guide revision the build followed.
- `installedIn` is optional: what the engine went in, such as a car or a boat. It has a name, a few paragraphs,
  and photos to show with them. It goes at the top of the build's page, and those photos aren't shown again
  under Photos. Never name a boat or give anything that identifies one, such as its hull number.
- A photo's `type` is `photo` unless it says `render`: a render or drawing made on a computer. The page labels
  each one "Rendering", so nobody takes it for the real thing.
- `parts` fills the guide's parts (`P1`) with what this build used, and can add parts of its own (`X1`).
- `tweaks` says what the build did differently at a step. It's shown only on the build's own page, never on the guide's step pages, so the guide stays about any engine of its kind.
- `values` holds the build's own calls on the guide's values: `decision` with a reason, `measured` with the
  result, or `not-checked` with a reason.
- `sources` are the build's own, credited on the guide's Sources page like any other.

**A guide never takes a number from a build.** A build is a record of what one builder did, not instructions.
Where a guide's value depends on the reader's parts, its status is `from-your-parts`, and it says whose spec the
reader's number comes from. Builds don't have revisions: their history is git. The checker makes sure every
step, part, value, and photo a build names is in its guide.

## 4. The site

### 4.1 Pages

| Address | Page |
|---|---|
| `/` | All builds, then planned engines under "Coming soon". Each card has only the picture and the name (manufacturer and engine). |
| `/about`, `/contact` | Linked from the bottom of every page. Contact gives contact@opensourcewrench.com. About says the site is a prototype and what it's for. |
| `/builds/:slug` | Overview: name, summary, the 12 categories with their steps by name, gallery, conventions |
| `/builds/:slug/bottom-end` and the other 11 | One category: its steps in order, and links to its steps in other categories |
| `/builds/:slug/step/:id` | One step on its own page, so a search can land on it |
| `/builds/:slug/basics` | Firing order, cylinder numbers, which end is which, and settings |
| `/builds/:slug/torque`, `/clearance`, `/sealant`, `/parts`, `/diagrams`, `/look-out-for` | Reference pages for one build. Hidden from the menu when the build has no such data. |
| `/builds/:slug/revisions` | Every revision and what changed. Linked from the revision under the guide's name. |
| `/builds/:slug/sources` | Every source on one page. It's the last one under Reference in the menu. |

- Home-page sketch:

```
OpenSourceWrench

+----------------------------------+
| [engine drawing]                 |
| VW: Air Cooled 1776              |
+----------------------------------+
```

- The home page shows with one build too. It doesn't skip to the build.
- The disclaimer is on every page, in the printable version, in the zip and in the README. Its one copy for the site is `src/builds/disclaimer.ts`.
- The build's name is on every one of its pages and on printouts, so a printed torque table says which engine it's for.
- The logo for now is the round badge, option 3 in `docs/logos/`, which keeps all ten options. The header bar and the build menu are the logo's dark blue, with the badge without its lettering next to the name in text.
- Each build can be downloaded as a printable version of the whole guide and as a zip of its JSON and assets. Both carry the name, date, license and the disclaimer. `localFile` paths are left out.
- Donations are a plain link, with no widget or script. There isn't one yet.

### 4.2 How it's built

- Astro builds static files into `dist/`, with no server code. Pages are made from whatever folders are in `builds/`.
- A diagram can have art behind its labels. A base component draws the parts in perspective, with `scripts/diagram-art.tsx`, and decides what goes where. An image model then repaints the base lightly, for the metal surfaces only. The result is `diagrams-src/art/<id>.webp`, with its settings in `<id>.json`. A person or an agent checks it against the base before it's kept, because a repaint can drop or invent parts. Never make a mechanical part from a prompt alone. Labels, numbers, leaders, and small parts that matter are drawn over the art, as vectors.
- React is only a development tool, to draw the diagrams. Each diagram's SVG carries its own styles, so a download looks right and a new build needs no site CSS. They're drawn with the flywheel end on the left and the pulley end on the right.
- The only browser code is the phone menu. Everything else works with JavaScript off.
- Every page has its own title and description, including the build's name.
- Scripts: `dev`, `build`, `preview`, `test`, `check:builds`, `check:revisions`, `release`, `gen:schema`, `gen:diagrams`. The dev server uses port 5181.
- Hosting settings and deploys live outside this repo. Pull requests here only run the tests and the build.

### 4.3 Text is for the reader

Nothing on the site talks to whoever builds it: no "show this on the site", "do not renumber" or "the spec gives no Tools". It belongs in this file or the README.

## 5. The checker

`npm run check:builds` checks every folder in `builds/`. It also runs as part of `npm test` and `npm run build`, so a bad build can't deploy. Messages name the build, file, ID and problem, for example: `vw-air-cooled-1776 steps.json C7: {T88} is not in values.json`.

It fails when:

- a file doesn't match the interface, or has a field that isn't in it;
- any of the 12 categories is missing or empty, or is skipped without a reason;
- a skipped category has steps;
- a step has no list of parts or tools, or no checks;
- a part in the parts list is in no step;
- there is no torque, measurement, sealant or source;
- the revisions have a gap, are out of order, or an old one has no date;
- an ID is used twice, or a step is in no category or listed twice;
- a step's letter doesn't match its category;
- a stub has more than a name and a picture;
- a reference, `requires`, source or asset doesn't exist in the same build;
- a `requires` points to a later step;
- a `sourced` value cites a source for another engine family;
- a `sourced` value has only `forum` sources;
- the last stage of a torque is a value and isn't its final value, or is an angle and `final` isn't `text`;
- a step has a typed torque: a number followed by `ft-lb`, `Nm` or `kg-m`, or "torque ... to" followed by a number;
- an asset file is missing, unlisted or has no alt text;
- two diagrams share a number.

## 6. Not now, and never in this repo

| Don't build | Do now, so it's possible later |
|---|---|
| A library of shared steps, or builds that inherit from others | Nothing. Each build has its own steps. General work such as cleaning and inventory is in A and written in each build. If that gets repetitive, a short shared checklist with no numbers would be enough. |
| Search, comments, accounts, an editor, unit conversion | Nothing |

Everything committed here is public, including old versions. Never commit:

- scans, pages, text or pictures from manuals, parts lists, books or other sites, unless they're confirmed public domain or under a license that fits CC BY-SA;
- prices, or the names of people and shops who haven't agreed to it;
- brand logos in the artwork;
- server details, keys, or anything personal: names, emails, places, or details of someone's own car or life.

A torque value from a manual is fine: record the number and cite the page, in our own words.

## 7. Where the specs come from

Use free and open sources, such as TheSamba, K24 forums, and open or out-of-copyright manuals, some of which are on TheSamba.

| Source | Good for | Watch for |
|---|---|---|
| Factory manuals, wherever they can be read | The value itself, with page and edition | Free to read isn't the same as out of copyright. Cite the number; don't republish the scan, text or pictures. |
| Public domain manuals | Everything, including text and pictures | Check each one. US government works, such as many Army technical manuals, are generally public domain. Most manuals from the 1960s on are probably still in copyright. |
| Part makers' own sheets | Aftermarket bolts, studs, bearings, cams | They replace the factory figure for that part |
| Forums | Finding the manual page, known problems, what works in practice | See rule 7 in 3.6. Link to the post and use our own words. |

For each value, an agent records the source, the page or post, and the figure as printed (`says`). A second pass opens the source again and compares. A person looks at whatever disagrees or is still `confirm`. Read forum pages one at a time as needed, follow each site's terms, and don't bulk-copy a site.
