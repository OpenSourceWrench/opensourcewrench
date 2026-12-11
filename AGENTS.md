# Agent notes for OpenSourceWrench

This repository is the engine builds and the site that shows them, at opensourcewrench.com.
People use these numbers to build real engines. A wrong torque value can wreck one.

## Read first

- `CONTRIBUTING.md`: the rules, and how to add an engine or change the format.
- `docs/design.md`: the whole format and the reasons for it. Section 6 lists what must never
  be committed.

## Rules

- **Never guess a torque, clearance, part number, or source.** Don't fill one in from memory.
  If you can't find it in a source, mark it `confirm` and say what needs checking.
- **Never cite a source you haven't opened.** Record what it says, with the page.
- **Never take a value from another build or a similar engine.**
- Don't copy text or pictures from manuals, books, or other sites.
- Everything here is public, with its history. Never commit manual scans, prices, keys, or
  anything personal such as names, emails, and places.
- In text, point to values: `{T1}`, not "24 ft-lb". The checker rejects typed torque.
- Put a step where the builder is when they do it. Check that every part and tool a step
  uses is there by then. If it isn't, say "Jumping ahead" and why.
- Text on the site is for the reader, not for whoever builds the site. Use plain words.
- Always use the Oxford comma: "boats, engines, motorcycles, and cars", not "motorcycles and cars".
- The maintainer is named only as Charlie, on the About page. Never add a surname anywhere: a test
  fails if one is on the built site. The one exception is the Ko-fi address, `KOFI` in `src/site.ts`. Commit as `OpenSourceWrench <noreply@opensourcewrench.com>`.
- Never put Twitter/X or any other social network on the site: no links, share buttons, icons,
  `twitter:` tags, or scripts. A test fails if one is there. Open Graph tags are enough for previews.
- Credit every source by name, with a link to it. Never embed another site: no frames, widgets,
  videos, or scripts or pictures loaded from it. Don't recreate its pages, layouts, or text. A test
  fails if a page loads anything from another site.
- Don't loosen a test or the checker to make a build pass. Fix the build, or propose a
  change to the format.
- Tell the person you're working for which numbers and steps they need to check themselves.
  They're responsible for what they send.

## Where things are

- The repository is <https://github.com/OpenSourceWrench/opensourcewrench>.
- `builds/<slug>/`: one engine. `steps.json`, `values.json`, `build.json`, `sources.json`,
  `assets.json`, and `assets/`.
- `builds/providers.json`: who provided the sources, credited first on every Sources page. When a guide
  cites a site that isn't there yet, add it, with its homepage. It's not part of any guide, so it needs
  no revision. The build fails if a source on the web has no provider. A source with no link and no
  provider, such as the builder's own notes, is left off the Sources page.
- `builds/<slug>/built/<id>/`: a build, one real engine made from that guide: its parts, tweaks, values, and
  photos. A guide never takes a number from a build. The maintainer's builds are `built/maintainer/`.
- `src/builds/schema.ts`: the format. `src/builds/check.ts`: the rules a schema can't express.
- `src/builds/lookup.ts`: how pages get at a build. Nothing in `src/` may be about one engine.
- `src/pages/`, `src/components/`, `src/layouts/`: the Astro site. It's static, and the only
  browser code is the phone menu.
- `tests/fixtures/valid/`: small made-up engines. Their numbers are fake, so never use them.

## Commands

```bash
npm install
npm run dev            # http://localhost:5181
npm run check:builds   # checks every build, with the file and item for each problem
npm test
npm run build
```

- After changing `src/builds/schema.ts`, run `npm run gen:schema`.
- After changing a build's `diagrams-src/`, run `npm run gen:diagrams`. Never edit the
  generated SVGs or `builds/build.schema.json` by hand.
- Any change to a guide needs a line in its draft revision: see "Say what changed" in
  `CONTRIBUTING.md`. Never edit a published revision, and never add a date by hand.
- Step, value, part, and diagram numbers are never reused or renumbered, because other text,
  links, and people's own notes point to them.
- Don't run `npm run release` unless the maintainer asks for it.
- Before you finish, run `npm test`, `npm run check:revisions`, and `npm run build`.

Hosting and deploys are handled outside this repository.
