# Contributing

Bring the pull requests. Fixes, new engines, and changes to the format are all welcome.

Please follow this guide so your pull request can be seriously considered. People use
these numbers to build real engines, so the rules are mostly about getting them right.

## Ways to help

- **Report a mistake.** Open an issue with the engine, the step or value (such as C7 or
  T8), what's wrong, and where the right answer comes from.
- **Fix a build.** Change its files and open a pull request.
- **Add an engine.** See below. You can open an issue first to say what you're working on.
- **Change the format.** If the format doesn't fit your engine, propose a better one. See
  below.

## The rules

1. **Never guess a number.** Every torque and clearance says where it came from. If you
   can't source it, give it the status `confirm` and say what needs checking.
2. **A forum post isn't enough by itself.** Back it up with a manual, a parts list, or the
   part maker. Until then it's `confirm`.
3. **The source has to be for your engine.** A number for a similar engine doesn't count.
4. **Use your own words.** Cite the manual and page, but don't copy its text, scans or
   pictures. Only add pictures you made, or that have a license that fits CC BY-SA 4.0.
5. **Engines only.** Leave out the chassis, the body, and separate transmissions.
6. **Nothing personal.** No names, places, prices, or stories about one person's car.
   Everything here is public, including old versions.
7. **AI tools are fine, but you're responsible for what you send.** Check every number and
   every step against its source yourself.

## Add an engine

1. Fork and clone the repository, then run `npm install`.
2. Copy `tests/fixtures/valid/type4-guide` into `builds/` and rename it, for example
   `builds/honda-k24a2`. The folder name becomes the web address. Everything in the
   example is made up, so replace all of it.
3. Change the files. `builds/build.schema.json` describes every field, and
   [the 1776](builds/vw-air-cooled-1776) is a full example.

   | File | What's in it |
   | --- | --- |
   | `build.json` | The engine, the parts, the 12 categories, notes |
   | `steps.json` | Every step |
   | `values.json` | Torque, measurements, sealant, and lube |
   | `sources.json` | Where the numbers come from. If a source is on a site that isn't in `builds/providers.json` yet, add the site there too, so it's credited on the Sources page. |
   | `assets.json` and `assets/` | Pictures and diagrams |

   - `engine.manufacturer` and `engine.name` make its name, such as "VW: Air Cooled 1776".
     Details such as dual port go in `summary`.
   - All 12 categories must be there. If your engine doesn't need one, give it `skip` with
     the reason. If the work happens in another category, list those steps in `doneIn`.
   - Put each step where you are when you do it. If you have to do something early, start
     the step with "Jumping ahead" and say why.
4. In text, point to values and don't retype them:

   | Write | For |
   | --- | --- |
   | `{T1}` | a torque value |
   | `{M1}` | a measurement |
   | `{P4}` or `{S1}` | a part, or a sealant |
   | `{C5}` | a step |
   | `{diagram:id}` | a diagram |
   | `{src:id\|p.16}` | a source, with the page |
   | `{confirm:what to check}` | anything that isn't settled |

5. Run `npm run check:builds`. Each message names the build, the file, the item, and the
   problem, such as `my-build steps.json C7: {T88} is not in values.json`.
6. Run `npm run dev` and read your build at http://localhost:5181.

The site needs no code changes. If a build draws its diagrams in code (`diagrams-src/`),
run `npm run gen:diagrams` after changing them.

To list an engine as "Coming soon", add a folder with only `stub.json` (its name and
picture) and the picture in `assets/`. `tests/fixtures/valid/planned-engine` is an example.

## Add your build

Built an engine from one of the guides? Add it, so others can see what you did.

1. Copy `tests/fixtures/valid/type4-guide/built/tester` into the guide's `built/` folder, and rename it
   with a short id, such as `built/blue-bus`. Everything in the example is made up.
2. In `build.json`, give it a `label`: a handle you pick, never your legal name. Say which guide revision you
   followed, what parts you used, what you did differently at each step, and your own calls on the guide's
   values. Cite sources the same way a guide does.
3. Add photos to `photos/` and list each one in `photos.json`, with the step it shows. Before you add one:
   remove its metadata (EXIF, location), and make sure nothing in it shows a place or a person: no
   addresses, plates, house numbers, faces, mail, or screens.
4. Run `npm run check:builds` and `npm test`. A build doesn't change the guide, so it needs no revision.

## Say what changed

Every guide has a revision number, so people can tell which copy they have. Any change to a
guide, even a typo, goes in its next revision.

1. Look at the top of `revisions` in the guide's `build.json`.
2. If the newest one has no date, it's a draft. Add a line to its `changes`.
3. If it has a date, it's published and can't change. Add the next number above it, with no date:

   ```json
   { "number": 2, "changes": ["C8: say how to check coil bind."] }
   ```

4. Start each line with the step, value, or diagram it's about. Never give an old number to
   something new.
5. Run `npm run check:revisions`. If your fork has no tags, get them first:
   `git fetch --tags https://github.com/OpenSourceWrench/opensourcewrench.git`

A new engine starts with revision 1 as a draft. It can go on the site before then, marked DRAFT on every page and kept out of search. We add the date when we publish it.

## Change the format

The format is [docs/design.md](docs/design.md), and `src/builds/schema.ts` and
`src/builds/check.ts` in code. A pull request that changes it should:

1. Say which engine doesn't fit, and why. A real example is the best argument.
2. Change the design, the code, and the tests together, and run `npm run gen:schema`.
3. Update every build in `builds/` so it still passes.

For a big change, open an issue first so we can talk about it before you do the work.

## Send the pull request

1. Keep it to one engine or one change.
2. Run `npm test`, `npm run check:revisions`, and `npm run build`. The same checks run on the pull request.
3. Say what you changed and where the numbers came from.

By sending it, you agree to share your work under the project's licenses:
[MIT](LICENSE) for code and [CC BY-SA 4.0](builds/LICENSE) for everything in `builds/`.
