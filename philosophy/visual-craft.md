# Visual craft — the details that stop a UI looking generated

A companion to the pillars in `AGENTS.md`, like `motion.md`, and labelled
honestly for the same reason: pillars 1-10 come from code decisions in
shipped apps. These twelve rules come from **design craft**: things a trained
eye notices in the first second and an AI-built page usually gets wrong. They
were collected from short design lessons, then checked against this site
(`apps/site`): every rule below names the file where the site follows it,
and the live before/after for each is on `/lessons`.

The pillars decide whether the code holds up. These decide whether anyone
believes a person cared about the result. A page can pass every pillar and
still read as "vibe-coded": evenly bold, evenly spaced, grey gradients, one
black blur under every card. Each rule is cheap. The tell is skipping them
all at once.

## How to use these

- They are **defaults inside any voice**, not a voice. A style agent may
  break one on purpose (brutalist-mono's hard offset shadow breaks
  "shadows come in layers"; that's its identity). Break a rule because the
  voice says so, never because nobody thought about it.
- Apply them as a pass **after** the layout works and **before** calling the
  page done. They're in the dsgn skill's checklist as facet 6.
- Every value below goes through tokens (`--shadow-ambient-raw`, `--frame-r`,
  `--ease-fluid`). A rule applied as a one-off hex in one component is a rule
  the next component forgets.

## Colour

### 1. Gradients go through OKLCH

Interpolate gradients in OKLCH, never plain sRGB. sRGB averages channels, so
two saturated hues meet in grey: blue to yellow passes through mud. OKLCH is
perceptual, so the midpoint keeps its lightness and chroma.

```css
/* wrong */ background: linear-gradient(90deg, #2b6bff, #ffd02e);
/* right */ background: linear-gradient(90deg in oklch, #2b6bff, #ffd02e);
```

On this site: the mesh backdrop's radial blobs, the hero's `.neon-headline`
and the holo cards' conic edge all say `in oklch` (`apps/site/app/globals.css`).
→ [See it live](/lessons#oklch-gradients)

### 2. Add grain to big gradients

A large, dark, smooth gradient bands on 8-bit screens (256 steps per
channel, stretched over 1000 px). A 3-6% noise layer dithers the steps away
and makes the surface read as a material.

```css
.grain-overlay { position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background-image: url(noise.svg); opacity: .045; }
```

On this site: `.grain-overlay`, mounted once in `components/site-chrome.tsx`
just above the aurora and below the content, at 4.5% with no blend mode. It
first sat above everything at z-30 with `mix-blend-mode: overlay`, which made
every scroll frame re-blend the whole page against the animated backdrop;
grain only has to cover the gradient, so it lives with the gradient.
→ [See it live](/lessons#grain)

### 3. No grey text on colour

On a coloured background soften text with white at 70-80% opacity, not a
grey. Grey is a different hue from the background, so it looks dirty and
loses contrast; translucent white picks up the background's hue.

```css
/* wrong */ color: #9a9a9a;
/* right */ color: rgb(255 255 255 / .8);
```

On this site: filled accent buttons and the active `/lessons` filter chip
use `--accent-foreground`, never a muted grey. → [See it live](/lessons#text-on-colour)

## Layout

### 4. One loud thing per card (hierarchy)

If everything is bold, nothing is. Decide what is read first and make only
that big, heavy or coloured; labels go small and quiet.

On this site: the home hero had two pill buttons of equal weight plus a
third text link. It now has one filled button ("Install the Skill") and one
quiet text link. → [See it live](/lessons#hierarchy)

### 5. Space shows what belongs together (proximity)

Tight inside a group, generous between groups. Equal gaps everywhere make
the eye guess which label belongs to which thing.

On this site: the home page's `SectionHead` keeps label → title → lead at
0.75-1 rem, and sections sit 8-10 rem apart (`apps/site/app/page.tsx`). The
pillar cards used an uneven 4/2, 2/4, 3/3 mosaic that grouped nothing; they
are now an even, numbered grid. → [See it live](/lessons#proximity)

## Depth

### 6. Shadows come in layers

Stack a tight contact shadow with wider, fainter ones, tinted toward the
background instead of black. One big black blur reads as a smudge.

```css
box-shadow: 0 1px 2px rgb(2 3 10 / .5), 0 4px 10px -2px rgb(2 3 10 / .35),
  0 16px 32px -12px rgb(2 3 10 / .5), 0 40px 80px -32px rgb(154 107 255 / .2);
```

On this site: `--shadow-ambient-raw` is four layers in the dark theme
(void-tinted, plus a faint violet bloom) and four warm-brown layers in the
light theme. Every `Frame` picks it up through `shadow-ambient`.
→ [See it live](/lessons#layered-shadows)

### 7. In the dark, lift with light

On a dark page shadows vanish, so raise surfaces by making them lighter and
giving them a 1 px top highlight. Never pure `#000` or `#fff` for large
areas: the glare makes text shimmer.

On this site: dark `--glass` was `#07080c99`, darker than the void it sat
on, so cards sank into the page. It is now `#10131ca8`, a step lighter, and
the ambient shadow starts with a 7% white inset hairline.
→ [See it live](/lessons#dark-elevation)

## Type

### 8. Keep lines readable

45-75 characters per line and 1.5-1.7 leading for body text. Cap the width in
`ch` so it follows the font size.

```css
.measure { max-width: 62ch; line-height: 1.65; text-wrap: pretty; }
```

On this site: `.measure` (globals.css) on every home lead and section intro;
the hero lead is held to 44ch because it sits beside the pole star.
→ [See it live](/lessons#measure)

### 9. Tighten big type, loosen small caps

Fonts are spaced for reading sizes. At display sizes pull tracking in; for
tiny uppercase labels push it out. Monospace caps are already wide-set and
need less than a sans would.

On this site: the hero and section titles had `tracking-wide` on Bebas Neue,
an already condensed face, which made 72 px headlines look loose. They use
`.display-tight` (-0.012em) now; labels use `.label-caps` (0.14em mono).
→ [See it live](/lessons#big-type-tracking)

## Motion

### 10. Ease out, and be quick

UI motion is ease-out (fast start, soft landing), 200-450 ms, never linear.
Only ambient loops (a backdrop drifting) may ease in and out, and only an
endless spin may be linear.

On this site: `--ease-fluid` everywhere. The holo cards' shadow, edge and
glare transitions used bare `ease`; they use `--ease-fluid` now.
→ [See it live](/lessons#easing)

## Details

### 11. Concentric corners

Inner radius = outer radius − padding. Same radius inside and out makes the
gap fat at the corners and thin on the sides.

```css
:root { --frame-r: 2rem; --frame-p: 1.5rem; }
.nest { border-radius: max(calc(var(--frame-r) - var(--frame-p)), .375rem); }
```

On this site: `Frame` uses `--frame-r` and `--frame-p`, the holo wrapper
shares `--frame-r`, and anything nested uses `.nest`.
→ [See it live](/lessons#concentric-radius)

### 12. Centre it for the eye, not the box

Asymmetric shapes (play triangles, arrows) look off-centre when their box is
centred. Nudge them toward their visual weight.

On this site: the trailing arrows on home links sit 1 px low (`Arrow` in
`apps/site/app/page.tsx`) and slide on hover instead of jumping.
→ [See it live](/lessons#optical-alignment)

## The pass, as a checklist

Before calling a page done:

1. Every gradient says `in oklch`; every large gradient has grain over it.
2. Each card and section has exactly one loudest element.
3. Gaps inside a group are visibly smaller than gaps between groups.
4. Shadows are layered and tinted; on dark, surfaces lift with lightness.
5. Body text is ≤ 75ch with ≥ 1.5 leading; display type is tracked in,
   small caps tracked out.
6. Transitions are ease-out and under 450 ms, with a reduced-motion path.
7. Nested corners are concentric; icons are optically centred.
8. No grey text on a coloured fill; no pure black or white surfaces.
