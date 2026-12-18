# Motion & animation — earn the frame, respect the override

A companion to the pillars in `AGENTS.md`, not a pillar itself — pillars
1-9 are extracted from three external shipped apps (lyric-viewer,
file-viewer, review-grader) and #10 from a fourth (dhruvchoudhary.com),
each evidenced by a commit in a repo this project doesn't own. This one is different on purpose: every claim below is sourced
from **this site** (`apps/site` in this repo) instead, because it's the one
place this project has a real, git-checkable animation decision to point at.
Same discipline as the rest of this philosophy — no invented "best
practices" — just a different, honestly-labeled source.

## Animation is not free — it must have a defined trigger, boundary, and off-switch

Every animated effect in this codebase answers three questions explicitly.
An effect that can't answer all three is a bug waiting to be found, not a
finished feature.

**1. What triggers it, and does the trigger fire exactly once per intent?**

`components/motion/reveal.tsx` fades/slides each section in the first time
it scrolls into view, driven by `IntersectionObserver`. The component's own
doc comment records a real failure mode found by direct testing, not
theorized: routing the "revealed" flag through React `state` on a page
mounting ~20 `Reveal`s at once (a component gallery) meant some of those
`setState` calls got scheduled at low priority and never actually
committed — content stayed invisible indefinitely on a fresh load, and only
"unstuck" after an unrelated click forced React to flush a render. The fix
was to stop modeling visibility as state entirely: toggle a CSS class
directly on the DOM node via a ref, removing React's scheduler from the
path. A single user interaction should never be a prerequisite for a page's
own content to appear.

```tsx
// Anti-pattern — visibility as React state. On a page mounting many of
// these at once, some setState calls can get scheduled and never commit.
const [revealed, setRevealed] = useState(false);
useEffect(() => {
  const obs = new IntersectionObserver(([e]) => e.isIntersecting && setRevealed(true));
  obs.observe(ref.current!);
}, []);
return <div className={revealed ? "reveal-in" : ""} ref={ref}>{children}</div>;
```

```tsx
// Fix — mutate the DOM node directly; no state, no scheduler in the path.
useEffect(() => {
  const obs = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) ref.current!.classList.add("reveal-in");
  });
  obs.observe(ref.current!);
}, []);
```

**2. What is its actual paint/layout boundary — does it risk hiding real content?**

`components/motion/cursor-glow.tsx` confines a pointer-following glow to a
container by painting it on its own absolutely-positioned sibling layer,
never as the container's own background or a wrapper around the content.
The doc comment names the specific trap this avoids: an ancestor's opacity
can't be "undone" by setting a child's opacity back to 1 — so if the glow
and the real content shared a parent/child relationship instead of being
siblings, an animation bug in the glow's opacity could take the actual
content down with it. The boundary between "decorative effect" and "content
the user came here to read" has to be a real DOM boundary, not just a
visual one that happens to look separated today.

**3. Does it stay off the render thread, and does it respect the user's OS-level preference?**

`components/motion/magnetic.tsx` (the hover-pull effect on buttons/links)
mutates `style.transform` directly via a ref on every `pointermove`,
specifically to avoid a React re-render on each event — only `transform` is
touched, so the effect is compositor-only. And `app/globals.css` gates
motion features with real cost against `prefers-reduced-motion`:
`scroll-behavior: smooth` only applies under `(prefers-reduced-motion:
no-preference)`, and under `(prefers-reduced-motion: reduce)`, `.reveal`'s
transition duration collapses to 1ms and `.progress-bar` animations are
disabled outright. Reduced motion isn't a visual tweak to consider later —
it's the same class of correctness property pillar #9 (`AGENTS.md`)
describes for `async`: something that fails silently (a user set the OS
preference, the app ignored it) rather than loudly, so it has to be checked
for explicitly rather than assumed away.

That gap is exactly what `magnetic.tsx` itself shipped with for a while:
compositor-only answers the first half of this question ("stays off the
render thread") but not the second ("respects OS preference") — the
component ran its `pointermove` handler and translated the element
regardless of `prefers-reduced-motion`, unlike `.reveal` and
`.progress-bar`, which both had a reduced-motion branch from the start. The
distinction that let it slip past review is that a magnetic pull is
triggered continuously by user interaction rather than firing once on
mount — it's easy to mentally file "interactive" motion as opt-in by
nature and skip the same check a passive scroll animation gets. The fix
reads `prefers-reduced-motion` into a ref on mount (and listens for it
changing mid-session, since a user can toggle the OS setting without
reloading the page) and no-ops the pointer handler when it's set, so the
button/link stays fully interactive with zero added motion, rather than
the effect being removed outright as a workaround. `app/globals.css` now
gates three motion features this way, not two — the count matters less
than the generalizable point: "this one's interactive, not passive" is not
a reason an effect is exempt from the same check.

## A seemingly-decorative effect can have a real layout cost — measure it like one

`app/globals.css` documents a scrollWidth bug found on this site: two
purely decorative background layers (`.mesh-gradient`, `.starfield`) are
`position: fixed` with a negative inset so their wash bleeds past the
viewport edge — the bled part is never actually visible. But Chromium still
counted that fixed element's full layout box toward
`document.documentElement.scrollWidth`, producing a real horizontal
scrollbar on every mobile width regardless of actual viewport width. The
comment records the wrong turns kept there deliberately so nobody re-walks
them: `overflow-x: hidden` fixed the scrollWidth bug but only when set on
**both** `html` and `body` — and doing that broke `position: sticky`
site-wide, because CSS's overflow spec forces the *other* axis to `auto`
too when one axis is set to `hidden`, turning `html`/`body` into their own
scroll container distinct from the viewport. Neither a viewport-exact
wrapper nor swapping the inset for an equivalent `transform: scale()`
worked either. `overflow-x: clip` on both `html` and `body` was the one
combination verified to fix both at once — `clip` explicitly forbids
scrolling (even programmatically), so it never triggers the
`hidden`-forces-the-other-axis-`auto` coupling that broke sticky. Verified,
not assumed: `scrollWidth` matches `clientWidth` at 360/375/390px in both
themes, and the sticky sidebar stays pinned across a 3000px scroll.

The generalizable rule: "it's just a decorative animation/background" is
not evidence that it has no layout cost. Measure the actual box model
consequence (`scrollWidth`, `clientWidth`, sticky-positioning behavior)
the same way pillar #4 (`AGENTS.md`) insists on measuring performance
claims — a vibe that something "looks contained" is not the same as
confirming it doesn't affect layout outside its visible bounds.

## The failure mode of an animation nobody asked to trigger

The most serious motion bug found on this site wasn't in a component this
project wrote — it was a default behavior of a dependency
(`cmdk`, the library behind `Command`) that this project didn't initially
account for. `cmdk` auto-selects a `Command`'s first item on mount and
calls `scrollIntoView({block: "nearest"})` on it. For a `Command` that's
already visible when it mounts, that's a no-op. For one mounted off-screen
(a demo sitting well down a long page, `Reveal`-wrapped so it mounts
immediately regardless of scroll position), that single `scrollIntoView`
call cascaded into the *entire page* scrolling itself thousands of pixels
down the moment the page loaded — confirmed by instrumenting
`Element.prototype.scrollIntoView` and tracing the call against a
production build, not guessed at. The fix (`components/lazy-mount.tsx`)
defers mounting that specific widget until it actually scrolls into view,
so the auto-select-and-scroll has nothing off-screen left to scroll toward.

The generalizable rule: an animation or auto-behavior you didn't write —
inherited from a UI library's own defaults — is still your bug once it
ships on your page. "It's the library's behavior" is not a reason it's
exempt from the same trigger/boundary/off-switch questions above; it's a
reason to audit a new interactive dependency's *default* mount behavior
specifically, not just its documented API.

## What this adds up to

The same three questions, asked of every effect in this codebase: what
triggers it, what's its actual paint/layout boundary, and does it respect
being turned off (by the OS preference, or by simply not being visible
yet). An effect that can answer all three is decoration in the good sense —
it never gets in the way of the content or the user's own accessibility
settings. One that can't is a bug with a delay timer on it.

## Ambient effects get a budget, measured on a throttled phone

Decoration that runs behind every page is paid for on every frame of every
visit, so it gets a cost cap, not just an off-switch. This site shipped an
aurora backdrop, a canvas pole star, spinning holo edges, blur-in reveals and
backdrop-blurred glass all at once, and on phones it lagged everywhere. The
home page measured **13fps** on a 390 px viewport at 4x CPU throttle
(headless Chrome, rAF frame times over 4 s idle and 4 s scrolling).

What it cost, and what replaced it:

- **WebGL backdrop at device resolution.** "Half resolution" of a 3x phone is
  still 1.3M fragment-shader pixels a frame. It now renders at a fixed 0.3
  (touch) or 0.4 (desktop) of CSS pixels, at 20/30fps, with 4 fbm octaves.
  Soft clouds moving a few pixels a second look identical.
- **A hidden layer still animating.** The CSS mesh fallback drifted its
  background-position under an opaque canvas that covered it. It is removed
  once the canvas has drawn.
- **Backdrop blur over an animated backdrop.** Every glass card re-blurred
  the aurora every frame. Touch devices get near-opaque glass instead.
- **Per-element effects multiplied by the page.** A dozen holo cards each
  spun an `@property` conic edge forever; only the active card spins now.
  Every `Reveal` animated `filter: blur()`; reveals are transform + opacity.
- **A blend mode over everything.** The grain overlay sat at z-30 with
  `mix-blend-mode: overlay`, re-blending the whole page on scroll. It now
  sits between the backdrop and the content, unblended.
- **String-building in a canvas loop.** The pole star built an `rgba()`
  string per dot per frame (~700 dots). Colours are precomputed per dot and
  opacity goes through `globalAlpha`; touch devices draw it at 30fps.

After: home **48fps** idle and scrolling on the same throttled phone, every
other page 60fps, and largest contentful paint 2.1 s → 0.4 s (the blur-in
reveals were holding the hero back).

The rule: before adding an always-on effect, ask what it costs on the slowest
device you support, at that device's pixel ratio, with everything else on
the page also running. Measure it with the CPU throttled, not on the laptop
you wrote it on.

### Second pass: every page, measured

The first pass fixed the home page; the second measured all 82 routes in the
sitemap the same way (390 px, 4x CPU throttle, plus total blocking time and
largest contentful paint per page), then fixed what the table showed:

| Across all 82 pages (phone) | Before | After |
|---|---|---|
| Worst page fps (idle / scroll) | 29 / 29 | 60 / 58 |
| Median total blocking time | 497 ms | 330 ms |
| Worst total blocking time | 810 ms | 506 ms |
| Median largest contentful paint | 400 ms | 252 ms |

- **Hydration did work the first paint never needed.** The ⌘K palette (cmdk),
  the Remix panel, the WebGL backdrop and the starfield were in every page's
  hydration bundle. They are `next/dynamic` chunks now (`site-chrome.tsx`);
  the palette keeps a pending-open flag so an early click isn't lost.
- **Reveal hid the hero until JavaScript ran.** Content in the first screen
  was `opacity: 0` until hydration added a class. The entrance is a CSS
  animation now, so the first screen paints immediately; the observer only
  holds back sections that start below the fold (with the 1.2 s safety net).
- **Twinkling stars cost a blur per glass panel per frame.** Three
  full-viewport layers animating opacity forced the compositor to redo every
  backdrop blur above them: a component page measured 16 fps on desktop with
  WebGL off, 60 with the twinkle removed.
- **An external avatar was the slowest paint on the site.** The avatar demo
  fetched a 460 px PNG from github.com through a redirect; it is a 4 KB
  local WebP now.

Desktop numbers from this harness are not comparable to a real machine:
headless Chrome draws WebGL and canvas in software, so the backdrop and the
pole star dominate there. Main-thread time is the honest desktop metric, and
its median is 76 ms.
