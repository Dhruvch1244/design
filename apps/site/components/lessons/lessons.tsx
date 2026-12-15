"use client";

import { useState } from "react";
import { Compare } from "./compare";
import { CopyButton } from "@/components/copy-button";
import { Reveal } from "@/components/motion/reveal";

/*
 * Design lessons. Every lesson is one rule, the reason, the code, and a live
 * before/after you can drag across. The demos deliberately use fixed colours
 * (not the site's tokens): each one is a specimen of a specific mistake and
 * its fix, so it has to look the same whatever voice the site is in.
 */

type Lesson = {
  slug: string;
  tag: string;
  title: string;
  rule: string;
  why: string;
  code: string;
  demo: React.ReactNode;
  controls?: React.ReactNode;
};

/* ---------- small helpers ---------- */

function luminance(hex: string) {
  const v = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);
  const lin = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

function Stage({
  children,
  bg,
  className = "",
}: {
  children: React.ReactNode;
  bg?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex h-64 w-full items-center justify-center p-6 sm:h-72 ${className}`}
      style={{ background: bg }}
    >
      {children}
    </div>
  );
}

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E\")";

/* ---------- interactive demos that need state ---------- */

function GradientDemo() {
  const [a, setA] = useState("#2b6bff");
  const [b, setB] = useState("#ffd02e");
  // Stacked, not split: a divider would compare the left half of one
  // gradient with the right half of the other, which proves nothing.
  const bar = (interp: string, label: string, good: boolean) => (
    <div>
      <p
        className={`mb-2 font-mono text-[10px] uppercase tracking-[0.16em] ${good ? "text-accent" : "text-muted-foreground"}`}
      >
        {label}
      </p>
      <div
        className="h-24 rounded-xl sm:h-28"
        style={{ background: `linear-gradient(90deg ${interp}, ${a}, ${b})` }}
      />
    </div>
  );
  return (
    <>
      <div className="space-y-5 rounded-2xl border border-border bg-[#0f1117] p-5">
        {bar("", "Before · sRGB (the default)", false)}
        {bar("in oklch", "After · in oklch", true)}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-4 font-mono text-xs text-muted-foreground">
        <label className="flex items-center gap-2">
          from
          <input
            type="color"
            value={a}
            onChange={(e) => setA(e.target.value)}
            className="h-7 w-10 cursor-pointer rounded border border-border bg-transparent"
          />
        </label>
        <label className="flex items-center gap-2">
          to
          <input
            type="color"
            value={b}
            onChange={(e) => setB(e.target.value)}
            className="h-7 w-10 cursor-pointer rounded border border-border bg-transparent"
          />
        </label>
        <span>pick two opposite hues and watch the top bar go grey</span>
      </div>
    </>
  );
}

function RadiusDemo() {
  const [pad, setPad] = useState(14);
  const outer = 28;
  const card = (inner: number) => (
    <Stage bg="#0f1117">
      <div
        className="w-full max-w-[280px]"
        style={{ background: "#1b1f2b", borderRadius: outer, padding: pad }}
      >
        <div
          className="h-36"
          style={{
            borderRadius: inner,
            background: "linear-gradient(135deg in oklch, #7c5cff, #2be6a3)",
          }}
        />
      </div>
    </Stage>
  );
  return (
    <>
      <Compare
        before={card(outer)}
        after={card(Math.max(0, outer - pad))}
        label="Compare nested radii"
      />
      <label className="mt-3 flex items-center gap-3 font-mono text-xs text-muted-foreground">
        padding {pad}px
        <input
          type="range"
          min={4}
          max={26}
          value={pad}
          onChange={(e) => setPad(Number(e.target.value))}
          className="w-40 accent-[var(--accent)]"
        />
        <span>
          inner radius = {outer} − {pad} = {Math.max(0, outer - pad)}px
        </span>
      </label>
    </>
  );
}

function EasingDemo() {
  const [run, setRun] = useState(0);
  const lane = (ease: string, ms: number) => (
    <Stage bg="#0f1117">
      <div
        className="lesson-lane relative h-14 w-full max-w-sm rounded-full"
        style={{ background: "#1b1f2b" }}
      >
        <div
          key={run}
          className="lesson-ball absolute left-1 top-1 h-12 w-12 rounded-full"
          style={{
            background: "#28e0ec",
            animationTimingFunction: ease,
            animationDuration: `${ms}ms`,
          }}
        />
      </div>
    </Stage>
  );
  return (
    <>
      <Compare
        before={lane("linear", 700)}
        after={lane("cubic-bezier(0.16, 1, 0.3, 1)", 420)}
        label="Compare linear and ease-out motion"
      />
      <button
        type="button"
        onClick={() => setRun((r) => r + 1)}
        className="mt-3 rounded-full border border-border px-4 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-accent hover:text-accent"
      >
        ▶ replay both
      </button>
    </>
  );
}

function MeasureDemo() {
  const text =
    "Long lines make the eye work twice: once to read, and again to find the start of the next line. Somewhere around 60 to 70 characters, with a little more air between lines, reading stops being effort and starts being flow. Most pages get this wrong by letting a paragraph run the full width of a wide screen.";
  const para = (good: boolean) => (
    <div className="flex h-72 w-full items-start bg-[#f7f5f2] p-6 text-[#14151a]">
      <p
        style={
          good
            ? { maxWidth: "62ch", lineHeight: 1.65, fontSize: 15 }
            : { lineHeight: 1.15, fontSize: 15 }
        }
      >
        {text}
      </p>
    </div>
  );
  return (
    <Compare
      before={para(false)}
      after={para(true)}
      label="Compare line length and leading"
    />
  );
}

/* ---------- the lessons ---------- */

const LESSONS: Lesson[] = [
  {
    slug: "oklch-gradients",
    tag: "Colour",
    title: "Gradients go through OKLCH",
    rule: "Interpolate gradients in OKLCH, never plain sRGB.",
    why: "sRGB blends two saturated hues by averaging their channels, which drags the middle through grey: blue to yellow turns to mud. OKLCH is perceptual, so the midpoint keeps its lightness and chroma and the gradient looks like light, not dirt.",
    code: "background: linear-gradient(90deg in oklch, #2b6bff, #ffd02e);",
    demo: <GradientDemo />,
  },
  {
    slug: "grain",
    tag: "Colour",
    title: "Add grain to big gradients",
    rule: "A large, dark, smooth gradient needs a whisper of noise.",
    why: "8-bit screens only have 256 steps per channel. Stretch a subtle gradient over a whole hero and you can see the steps as bands. A 3-6% noise layer dithers the steps away and makes the surface feel like a material instead of a vector.",
    code: `.hero::after {
  content: ""; position: absolute; inset: 0;
  background-image: url(noise.svg);
  opacity: .06; mix-blend-mode: overlay; pointer-events: none;
}`,
    demo: (
      <Compare
        label="Compare a gradient with and without grain"
        before={
          <Stage bg="radial-gradient(120% 90% at 20% 0%, #5b2fd0, #1a1033 45%, #0b0c14 80%)">
            {null}
          </Stage>
        }
        after={
          <div className="relative">
            <Stage bg="radial-gradient(120% 90% at 20% 0%, #5b2fd0, #1a1033 45%, #0b0c14 80%)">
              {null}
            </Stage>
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: NOISE,
                opacity: 0.14,
                mixBlendMode: "screen",
              }}
            />
          </div>
        }
      />
    ),
  },
  {
    slug: "hierarchy",
    tag: "Layout",
    title: "One loud thing per card",
    rule: "If everything is bold, nothing is. Pick the one thing to read first.",
    why: "Hierarchy comes from contrast between elements: size, weight and colour. Make the key number big, the label small and quiet, and the secondary text a softer colour. The reader's eye now has a path instead of a wall.",
    code: `.price  { font-size: 2.5rem; font-weight: 700; }
.label  { font-size: .75rem; letter-spacing: .08em; color: var(--ink-faint); }
.detail { font-size: .875rem; color: var(--ink-soft); }`,
    demo: (
      <Compare
        label="Compare flat and clear hierarchy"
        before={
          <Stage bg="#f7f5f2">
            <div className="w-64 rounded-2xl bg-white p-5 text-[#14151a] shadow-sm">
              <p className="font-bold">PRO PLAN</p>
              <p className="font-bold">$24 PER MONTH</p>
              <p className="font-bold">
                Unlimited projects and priority support
              </p>
              <p className="mt-2 font-bold text-[#2b6bff]">START FREE TRIAL</p>
            </div>
          </Stage>
        }
        after={
          <Stage bg="#f7f5f2">
            <div className="w-64 rounded-2xl bg-white p-5 text-[#14151a] shadow-sm">
              <p className="text-[11px] uppercase tracking-[0.12em] text-[#6c6f7c]">
                Pro plan
              </p>
              <p className="mt-1 text-4xl font-bold tracking-tight">
                $24
                <span className="text-sm font-normal text-[#6c6f7c]">
                  {" "}
                  / month
                </span>
              </p>
              <p className="mt-2 text-sm text-[#43454f]">
                Unlimited projects and priority support.
              </p>
              <p className="mt-4 inline-block rounded-full bg-[#2b6bff] px-4 py-2 text-sm font-medium text-white">
                Start free trial
              </p>
            </div>
          </Stage>
        }
      />
    ),
  },
  {
    slug: "proximity",
    tag: "Layout",
    title: "Space shows what belongs together",
    rule: "Tight inside a group, generous between groups.",
    why: "When every gap is the same, the eye can't tell which label goes with which field. Put a label 6px from its input and 24px from the next field and the form reads as three clear pairs, with no extra lines or boxes.",
    code: `.field        { display: grid; gap: 6px; }   /* label ↔ input */
.field + .field { margin-top: 24px; }          /* pair ↔ pair */`,
    demo: (() => {
      const form = (inner: number, outer: number) => (
        <Stage bg="#f7f5f2">
          <div className="w-64 text-[#14151a]">
            {["Name", "Email", "Company"].map((l, i) => (
              <div key={l} style={{ marginTop: i ? outer : 0 }}>
                <p className="text-xs font-medium">{l}</p>
                <div
                  className="rounded-lg border border-[#d6d3cc] bg-white"
                  style={{ marginTop: inner, height: 32 }}
                />
              </div>
            ))}
          </div>
        </Stage>
      );
      return (
        <Compare
          before={form(14, 14)}
          after={form(6, 22)}
          label="Compare even and grouped spacing"
        />
      );
    })(),
  },
  {
    slug: "layered-shadows",
    tag: "Depth",
    title: "Shadows come in layers",
    rule: "Stack a tight contact shadow with a wide soft one, tinted, not black.",
    why: "A single big black blur looks like a smudge. Real objects cast a short dark shadow where they touch and a long faint one further away. Two or three layers at low opacity, tinted toward the background, read as an object resting on a surface.",
    code: `box-shadow:
  0 1px 2px  rgb(20 24 60 / .08),
  0 4px 12px rgb(20 24 60 / .08),
  0 24px 48px -12px rgb(20 24 60 / .18);`,
    demo: (
      <Compare
        label="Compare a harsh and a layered shadow"
        before={
          <Stage bg="#eef0f6">
            <div
              className="h-36 w-56 rounded-2xl bg-white"
              style={{ boxShadow: "0 0 24px rgba(0,0,0,.5)" }}
            />
          </Stage>
        }
        after={
          <Stage bg="#eef0f6">
            <div
              className="h-36 w-56 rounded-2xl bg-white"
              style={{
                boxShadow:
                  "0 1px 2px rgb(20 24 60 / .08), 0 4px 12px rgb(20 24 60 / .08), 0 24px 48px -12px rgb(20 24 60 / .22)",
              }}
            />
          </Stage>
        }
      />
    ),
  },
  {
    slug: "concentric-radius",
    tag: "Details",
    title: "Nested corners are concentric",
    rule: "Inner radius = outer radius − padding.",
    why: "Giving a card and the image inside it the same radius makes the gap between them fat at the corners and thin on the sides. Subtract the padding and the two curves share a centre, so the gap is even all the way round. Drag the padding to see it hold.",
    code: `.card  { border-radius: 28px; padding: 14px; }
.card img { border-radius: calc(28px - 14px); }`,
    demo: <RadiusDemo />,
  },
  {
    slug: "text-on-colour",
    tag: "Colour",
    title: "No grey text on colour",
    rule: "On a coloured background, soften text with opacity of white, not grey.",
    why: `Grey is a different hue from the background, so it looks dirty and fails contrast. White at 70-80% opacity picks up the background's own hue and stays readable. Here: grey on blue is ${contrast("#9a9a9a", "#2b4cff").toFixed(1)}:1, white at 80% is about ${contrast("#d5dbff", "#2b4cff").toFixed(1)}:1.`,
    code: "color: rgb(255 255 255 / .8); /* not #9a9a9a */",
    demo: (() => {
      const card = (secondary: string) => (
        <Stage bg="#f7f5f2">
          <div
            className="w-64 rounded-2xl p-5"
            style={{ background: "#2b4cff" }}
          >
            <p className="text-lg font-semibold text-white">Weekly report</p>
            <p className="mt-1 text-sm" style={{ color: secondary }}>
              Revenue is up 12% on last week, driven by the new pricing page.
            </p>
          </div>
        </Stage>
      );
      return (
        <Compare
          before={card("#9a9a9a")}
          after={card("rgb(255 255 255 / .8)")}
          label="Compare grey and translucent white text"
        />
      );
    })(),
  },
  {
    slug: "measure",
    tag: "Type",
    title: "Keep lines readable",
    rule: "45-75 characters per line, line-height around 1.5-1.7 for body text.",
    why: "Width and leading are the two dials that decide whether a paragraph gets read or skimmed. Cap the measure in ch units so it scales with the font, and give body copy more leading than headings.",
    code: "p { max-width: 62ch; line-height: 1.65; }",
    demo: <MeasureDemo />,
  },
  {
    slug: "big-type-tracking",
    tag: "Type",
    title: "Tighten big type, loosen small caps",
    rule: "Large headings get negative tracking; tiny uppercase labels get positive tracking.",
    why: "Fonts are spaced for reading sizes. Blown up to 64px the gaps look loose, so pull them in about 2-3%. Shrunk to 11px in capitals the letters crowd, so push them apart about 8-12%.",
    code: `h1     { font-size: 4rem; letter-spacing: -0.03em; line-height: 1; }
.label { font-size: .7rem; text-transform: uppercase; letter-spacing: .1em; }`,
    demo: (() => {
      const t = (good: boolean) => (
        <Stage bg="#0f1117">
          <div className="text-[#f2f4f8]">
            <p
              className="text-[11px] uppercase text-[#a8afc0]"
              style={{ letterSpacing: good ? "0.12em" : "0" }}
            >
              Case study · 2026
            </p>
            <p
              className="mt-2 text-5xl font-bold sm:text-6xl"
              style={{
                letterSpacing: good ? "-0.035em" : "0.01em",
                lineHeight: good ? 1 : 1.3,
              }}
            >
              Ship the feeling.
            </p>
          </div>
        </Stage>
      );
      return (
        <Compare
          before={t(false)}
          after={t(true)}
          label="Compare default and tuned tracking"
        />
      );
    })(),
  },
  {
    slug: "easing",
    tag: "Motion",
    title: "Ease out, and be quick",
    rule: "UI motion: ease-out (fast start, soft landing), 200-450ms. Never linear.",
    why: "Linear motion starts and stops like a machine. Things in the real world accelerate and settle, and an interface feels responsive when it reacts instantly and then settles in place. Press replay and watch the right half.",
    code: "transition: transform 420ms cubic-bezier(0.16, 1, 0.3, 1);",
    demo: <EasingDemo />,
  },
  {
    slug: "optical-alignment",
    tag: "Details",
    title: "Centre it for the eye, not the box",
    rule: "Nudge asymmetric shapes (play icons, arrows) toward their visual weight.",
    why: "A play triangle's bounding box is centred, but most of its mass sits on the left, so it looks shoved left. Shift it right by roughly 1/12 of the button and it finally looks centred, even though the maths says it isn't.",
    code: ".play svg { transform: translateX(8%); }",
    demo: (() => {
      const b = (nudge: number) => (
        <Stage bg="#f7f5f2">
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[#14151a] text-white">
            <svg
              viewBox="0 0 24 24"
              width="44"
              height="44"
              style={{ transform: `translateX(${nudge}px)` }}
            >
              <path d="M6 4l14 8-14 8z" fill="currentColor" />
            </svg>
          </div>
        </Stage>
      );
      return (
        <Compare
          before={b(0)}
          after={b(4)}
          label="Compare geometric and optical centring"
        />
      );
    })(),
  },
  {
    slug: "dark-elevation",
    tag: "Depth",
    title: "In the dark, lift with light",
    rule: "On dark themes, raise surfaces by making them lighter and adding a hairline, not by adding shadow.",
    why: "Shadows vanish on a near-black page, so dark cards stacked on dark backgrounds merge into one slab. Step each level a little lighter and give it a 1px top highlight; that is how elevation reads when the room is dark. And never use pure #000 or #fff: the glare makes text shimmer.",
    code: `--surface-0: #0b0c10;  --surface-1: #12141b;  --surface-2: #1a1d27;
.card { background: var(--surface-1);
        box-shadow: inset 0 1px 0 rgb(255 255 255 / .06); }`,
    demo: (
      <Compare
        label="Compare dark surfaces with shadows and with light"
        before={
          <Stage bg="#000">
            <div
              className="w-64 rounded-2xl p-4"
              style={{
                background: "#000",
                boxShadow: "0 10px 30px rgba(0,0,0,.6)",
              }}
            >
              <p className="text-sm text-white">Inbox</p>
              <div
                className="mt-3 rounded-xl p-3"
                style={{
                  background: "#050505",
                  boxShadow: "0 6px 16px rgba(0,0,0,.7)",
                }}
              >
                <p className="text-xs text-white">3 new messages</p>
              </div>
            </div>
          </Stage>
        }
        after={
          <Stage bg="#0b0c10">
            <div
              className="w-64 rounded-2xl p-4"
              style={{
                background: "#14161e",
                boxShadow: "inset 0 1px 0 rgb(255 255 255 / .06)",
              }}
            >
              <p className="text-sm text-[#ececf1]">Inbox</p>
              <div
                className="mt-3 rounded-xl p-3"
                style={{
                  background: "#1d2030",
                  boxShadow: "inset 0 1px 0 rgb(255 255 255 / .08)",
                }}
              >
                <p className="text-xs text-[#c9ccd8]">3 new messages</p>
              </div>
            </div>
          </Stage>
        }
      />
    ),
  },
];

const TAGS = ["All", ...Array.from(new Set(LESSONS.map((l) => l.tag)))];

export function Lessons() {
  const [tag, setTag] = useState("All");
  const shown = LESSONS.filter((l) => tag === "All" || l.tag === tag);

  return (
    <>
      <div className="lessons-progress" aria-hidden="true" />

      <div className="-mx-2 mt-10 overflow-x-auto px-2 pb-2">
        <div
          className="flex w-max gap-2 rounded-full border border-border bg-glass p-1.5 backdrop-blur-xl"
          role="group"
          aria-label="Filter lessons"
        >
          {TAGS.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tag === t}
              onClick={() => setTag(t)}
              className={
                tag === t
                  ? "rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground"
                  : "rounded-full px-4 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              }
            >
              {t}
              <span className="ml-1.5 font-mono text-[10px] opacity-70">
                {t === "All"
                  ? LESSONS.length
                  : LESSONS.filter((l) => l.tag === t).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      <ol className="mt-10 space-y-24 sm:space-y-32">
        {shown.map((lesson) => {
          const n = LESSONS.indexOf(lesson) + 1;
          return (
            <li key={lesson.slug} id={lesson.slug} className="scroll-mt-40">
              <Reveal className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:items-start md:gap-12">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-4">
                    <span className="lesson-num font-display text-6xl leading-none sm:text-7xl">
                      {String(n).padStart(2, "0")}
                    </span>
                    <span className="rounded-full border border-border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                      {lesson.tag}
                    </span>
                  </div>
                  <h2 className="mt-5 font-display text-3xl uppercase leading-[1.02] tracking-wide sm:text-4xl">
                    <a href={`#${lesson.slug}`} className="hover:text-accent">
                      {lesson.title}
                    </a>
                  </h2>
                  <p className="mt-4 border-l-2 border-accent pl-4 text-base font-medium text-foreground">
                    {lesson.rule}
                  </p>
                  <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">
                    {lesson.why}
                  </p>
                  <div className="relative mt-5">
                    <pre className="overflow-x-auto rounded-xl border border-border bg-card p-4 pr-12 font-mono text-[12px] leading-relaxed text-accent">
                      <code>{lesson.code}</code>
                    </pre>
                    <div className="absolute right-2 top-2">
                      <CopyButton text={lesson.code} />
                    </div>
                  </div>
                </div>
                <div className="min-w-0">{lesson.demo}</div>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </>
  );
}

export const LESSON_COUNT = LESSONS.length;
