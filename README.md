<img src="public/logo.png" alt="OpenSourceWrench logo" width="180">

# OpenSourceWrench

Mechanical reference guides anyone can read, download, and use.

**Read the guides at [opensourcewrench.com](https://opensourcewrench.com).**

This repository has the engine builds, their diagrams, and the code for the site. Each
build is a folder of JSON files and pictures. Every build uses the same format, so once
you know your way around one engine, you know your way around all of them.

This is a prototype and a work in progress. The first build is the
[VW: Air Cooled 1776](builds/vw-air-cooled-1776). [TODO.md](TODO.md) lists what's next.

## The format

Every engine has the same 12 categories, and A to L is the order you build it in:

| | | | |
| --- | --- | --- | --- |
| **A** Prep | **B** Bottom end | **C** Top end | **D** Cam and timing |
| **E** Lubrication | **F** Cooling | **G** Fuel and intake | **H** Exhaust |
| **I** Belts and pulleys | **J** Ignition | **K** Electrical | **L** Wrap up |

- An engine can skip a category, but it has to say so and why. A diesel skips Ignition.
- Every step lists its parts, tools, procedure, and checks.
- Every torque value and clearance says where it came from, or says that it still needs
  to be confirmed.
- Values belong to one engine. Nothing is shared between builds, so a number from one
  can't end up in another.
- Every guide has a revision number and a list of what changed, so you can tell which copy
  you have. Old revisions are in this repository's tags.

[docs/design.md](docs/design.md) has the whole format and the reasons for it.

## Contribute

Contributions are welcome: a corrected number, a clearer step, a new engine, or a change
to the format itself. [CONTRIBUTING.md](CONTRIBUTING.md) says how.

## Run the site

You need Node 22.23.4 or newer.

```bash
npm install
npm run dev     # http://localhost:5181
npm test
npm run build   # checks the builds, then writes the site to dist/
```

## What's where

| Where | What's in it |
| --- | --- |
| `builds/` | One folder for each engine, and `build.schema.json`, which describes every field |
| `docs/` | The format and design, and the logo options |
| `src/builds/` | The format in code, and the checker |
| `src/pages/`, `src/components/`, `src/layouts/` | The site, made with Astro |
| `AGENTS.md` | Instructions for AI agents working here |
| `tests/` | The tests, with small made-up engines in `tests/fixtures/valid/` |

## Check every spec before you use it

Every engine build on this site is a contribution, and any of them can contain mistakes. We make our best effort to keep the information accurate, but we aren't perfect.

The specs apply only to the exact engine and parts listed. Before you rely on any torque, clearance, part number, or procedure, confirm it against the factory manual for your engine and the instructions that came with your parts. If they disagree with this site, don't go by this site.

Everything here is provided as is, with no warranty of any kind. Engine work can cause injury and expensive damage, and you do it at your own risk. OpenSourceWrench and its contributors aren't responsible for errors or omissions, or for any injury, damage, or loss that comes from using this information.

## Licenses

- Code: [MIT](LICENSE)
- Builds, meaning everything in `builds/`: [CC BY-SA 4.0](builds/LICENSE). Use
  them for anything, give credit, and share your changes under the same license.
