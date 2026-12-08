# OpenSourceWrench logo options

**In use for now: 3, the round badge** (chosen December 7, 2026). The others are kept here to compare or change later.

The site uses three files made from it, in `public/`: `logo.png` (with the name), `logo-small.png` and `favicon.png` (without the name, which can't be read at small sizes).

Artwork: Z-Image-Turbo, run locally, 9 steps. The name was added afterwards with the Jost font, so it is real type, not drawn by the model. `art/` has the artwork without the name.

Most of them began from a simple sketch drawn in code (`art/start-images/`), so the parts have the right shape; the model then redrew the sketch. For those, the `--image` and `--strength` options are needed to repeat the result. Near-white backgrounds were set to pure white in the finals.

## 1. 01-piston-mascot.png

- Idea: Smiling blue piston holding up a wrench and giving a thumbs up.
- Seed: 51 (1024x1024)
- Extra options: `--image art/start-images/01-piston-mascot-start.png --strength 0.5 --mask art/start-images/01-piston-mascot-mask.png`
- Prompt: A cheerful cartoon mascot that is a blue engine piston with a flat round top and ring grooves, a big smiling face, white cartoon gloves, one hand holding a silver wrench, the other giving a thumbs up, smooth arched bottom edge and one silver connecting rod with a round ring end below the body. Flat vector cartoon logo illustration, thick dark navy outlines, flat colors in bright blue, light blue, silver gray and white, simple shapes, clean, centered on a plain pure white background, no text, no letters.
- Made in two steps. The first image had two mismatched legs, so the bottom was redrawn as one connecting rod and blended in with the mask. A 2-pixel seam was smoothed by hand. First image: seed 41, text prompt only: A cheerful cartoon mascot that is an engine piston: the body is a short wide blue metal cylinder with a flat round top and three ring grooves around the upper edge, a big smiling face with two large eyes on the side of the cylinder, two arms with white cartoon gloves, one hand holding up a silver open-end wrench, the other hand giving a thumbs up, a silver connecting rod with a round ring end below the body. Flat vector cartoon logo illustration, thick dark navy outlines, flat colors in bright blue, light blue, silver gray and white, simple shapes, clean, centered on a plain pure white background, no text, no letters.

## 2. 02-piston-wrench-icon.png

- Idea: Icon only: a piston whose connecting rod turns into an open-end wrench, on a blue app tile.
- Seed: 52 (1024x1024)
- Extra options: `--image art/start-images/02-piston-wrench-icon-start.png --strength 0.5`
- Prompt: An app icon, a blue rounded square with a white engine piston in it, flat round top, three ring grooves and a round wrist pin hole, whose connecting rod turns into an open-end wrench head at the bottom, jaw pointing down. Flat vector cartoon logo illustration, thick dark navy outlines, flat colors in bright blue, light blue, silver gray and white, simple shapes, clean, centered on a plain pure white background, no text, no letters.

## 3. 03-round-badge.png

- Idea: Round badge with the name on the ring, and a piston and a wrench side by side.
- Seed: 54 (1024x1024)
- Extra options: `--image art/start-images/03-round-badge-start.png --strength 0.5`
- Prompt: A round badge emblem with a wide plain empty blue ring border, and inside the white center a blue engine piston with a silver connecting rod standing next to a silver combination wrench. Flat vector cartoon logo illustration, thick dark navy outlines, flat colors in bright blue, light blue, silver gray and white, simple shapes, clean, centered on a plain pure white background, no text, no letters.
- The three hex nuts on the ring were drawn in code with the name.

## 4. 04-wrench-o-wordmark.png

- Idea: One-line name where the box end of a wrench is the O.
- Seed: 55 (1216x512)
- Extra options: `--image art/start-images/04-wrench-o-wordmark-start.png --strength 0.45`
- Prompt: A short horizontal blue combination wrench, open jaw at the left end, large round box end ring with a big hexagon hole at the right end. Flat vector cartoon logo illustration, thick dark navy outlines, flat colors in bright blue, light blue, silver gray and white, simple shapes, clean, centered on a plain pure white background, no text, no letters.

## 5. 05-high-five.png

- Idea: Two piston characters giving each other a high five.
- Seed: 38 (1024x1024)
- Extra options: `--image art/start-images/05-high-five-start.png --strength 0.7`
- Prompt: Two cheerful cartoon engine piston characters giving each other a high five with white cartoon gloves, one blue and one light blue, with big smiling faces, flat round tops, three ring grooves near the top, and silver connecting rods below. Flat vector cartoon logo illustration, thick dark navy outlines, flat colors in bright blue, light blue, silver gray and white, simple shapes, clean, centered on a plain pure white background, no text, no letters.

## 6. 06-retro-garage.png

- Idea: Old-cartoon garage mascot: a silver piston with a cap, big shoes and a wrench, waving.
- Seed: 42 (1024x1024)
- Extra options: none (text prompt only)
- Prompt: A 1930s rubber hose style cartoon garage mascot: a walking engine piston character wearing a small blue mechanic cap, pie-cut eyes and a big grin. The body is a short wide silver metal cylinder with three ring grooves at the top edge, smooth straight sides, and a curved notch cut out of the bottom edge between the legs. Rubber hose arms and legs, white gloves, big blue shoes, one hand holding a large open-end wrench over its shoulder, the other hand waving. Flat vector cartoon logo illustration, thick dark navy outlines, flat colors in bright blue, light blue, silver gray and white, simple shapes, clean, centered on a plain pure white background, no text, no letters.
- A pale floor shadow was removed in the final.

## 7. 07-crossed.png

- Idea: A piston and a wrench crossed in an X, next to the name on one line.
- Seed: 31 (1024x1024)
- Extra options: `--image art/start-images/07-crossed-start.png --strength 0.6`
- Prompt: A bold emblem of an engine piston with its connecting rod crossed in an X with a silver combination wrench. Blue piston with a flat round top, three ring grooves and a wrist pin, silver connecting rod. Glossy cartoon highlights. Flat vector cartoon logo illustration, thick dark navy outlines, flat colors in bright blue, light blue, silver gray and white, simple shapes, clean, centered on a plain pure white background, no text, no letters.

## 8. 08-wrench-buddy.png

- Idea: The wrench is the character, holding a small piston and giving a thumbs up.
- Seed: 57 (1024x1024)
- Extra options: none (text prompt only)
- Prompt: A cheerful cartoon mascot that is a blue open-end wrench standing upright, the open jaw at the top is like its head, two big friendly eyes and a smile just below the jaw, two arms with white cartoon gloves, the right hand giving a thumbs up and the left hand holding up a small silver engine piston with a connecting rod, two feet with white shoes. Flat vector cartoon logo illustration, thick dark navy outlines, flat colors in bright blue, light blue, silver gray and white, simple shapes, clean, centered on a plain pure white background, no text, no letters.

## 9. 09-open-manual.png

- Idea: A piston rising out of an open book, for the rebuild guides.
- Seed: 37 (1024x1024)
- Extra options: `--image art/start-images/09-open-manual-start.png --strength 0.6`
- Prompt: A blue engine piston with silver connecting rod rising out of the middle of an open book with blue covers and blank white pages. The piston has a flat round top, three ring grooves and a wrist pin. Flat vector cartoon logo illustration, thick dark navy outlines, flat colors in bright blue, light blue, silver gray and white, simple shapes, clean, centered on a plain pure white background, no text, no letters.

## 10. 10-w-pistons.png

- Idea: Two pistons and a wrench fanned out from one pin, roughly a W for Wrench.
- Seed: 36 (1024x1024)
- Extra options: `--image art/start-images/10-w-pistons-start.png --strength 0.55`
- Prompt: A symmetrical emblem: two blue engine pistons with silver connecting rods spread in a V shape and joined at one round pin at the bottom, with a silver open-end wrench standing upright in the middle between them. Flat vector cartoon logo illustration, thick dark navy outlines, flat colors in bright blue, light blue, silver gray and white, simple shapes, clean, centered on a plain pure white background, no text, no letters.
