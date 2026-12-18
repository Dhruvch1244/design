# Visual craft — the pass that stops a build looking generated

Condensed from `philosophy/visual-craft.md`. The ten pillars decide whether the
code holds up; these twelve decide whether the result looks like a person cared.
An AI-built page usually fails all of them at once: evenly bold, evenly spaced,
sRGB gradients through grey, one black blur under every card. Each fix is cheap.

They are **defaults inside every voice**. A style agent may break one on purpose
when its file says so (brutalist-mono's flat fills and hard offset shadow
break rules 1, 2 and 6 by design). Never break one by not thinking about it. Live before/afters for
each are at https://design.dhruvchoudhary.com/lessons.

| # | Rule | Do | Not |
|---|---|---|---|
| 1 | Gradients go through OKLCH | `linear-gradient(90deg in oklch, a, b)`; `radial-gradient(40% 40% at 20% 20% in oklch, …)`; `color-mix(in oklch, …)` | plain sRGB between two saturated hues (the midpoint goes grey) |
| 2 | Grain over big gradients | one fixed noise layer, 3-6% opacity, between the gradient and the content (not over everything), `pointer-events: none` | a smooth full-screen gradient that bands on 8-bit screens |
| 3 | No grey text on colour | `rgb(255 255 255 / .8)` or the fill's `*-foreground` token | `#999` on a coloured fill |
| 4 | One loud thing per card/section | one filled CTA, the rest text links; one big number, small quiet labels | two equal pill buttons plus a third link |
| 5 | Proximity | gaps inside a group visibly smaller than between groups (label→title ~0.75rem, sections 8-10rem) | the same `gap-4` everywhere |
| 6 | Layered, tinted shadows | 3-4 layers: contact (1-2px), mid, wide, tinted toward the background | one `0 24px 48px black` blur |
| 7 | Dark elevation is light | raised surfaces a step lighter than the page + 1px inset top highlight; no pure #000/#fff areas | a "glass" card darker than the void it sits on |
| 8 | Measure | body ≤ 75ch (62ch default), leading 1.5-1.7, `text-wrap: pretty` | full-width paragraphs at leading 1.2 |
| 9 | Tracking by size | display type tracked in (-0.01 to -0.03em; less for condensed faces), small caps tracked out (0.08-0.2em; less for mono) | `tracking-wide` on a 72px headline |
| 10 | Ease out, quickly | the voice's named curve, 200-450ms; ease-in-out only for ambient loops, linear only for endless spins | `ease`, `linear`, or 900ms UI transitions |
| 11 | Concentric corners | inner radius = outer radius − padding (publish both as tokens, derive the inner one) | the same radius on a card and the image inside it |
| 12 | Optical alignment | nudge play icons/arrows toward their visual weight (~1/12 of the box, or 1px for an inline arrow) | trusting the bounding box |

## Where the reference site does it

So you can copy a working shape rather than invent one (`apps/site`):

- `app/globals.css`: the mesh backdrop, `.neon-headline` and the holo edge use
  `in oklch`; `--shadow-ambient-raw` is the four-layer shadow per theme; dark
  `--glass` is lighter than `--void`; `--frame-r`/`--frame-p` and the `.nest`,
  `.measure`, `.display-tight`, `.label-caps` utilities.
- `components/site-chrome.tsx`: the single `.grain-overlay`.
- `components/brand/frame.tsx`: the card corner comes from `--frame-r`.
- `app/page.tsx`: one CTA in the hero, `SectionHead` spacing, the optically
  nudged `Arrow`.
- `lib/craft.ts`: the twelve rules as data, each with where the site applies it.
