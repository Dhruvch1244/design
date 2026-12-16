import Image from "next/image";
import { Link } from "@/components/link";
import { Button } from "@/components/dsgn/button";
import { Badge } from "@/components/dsgn/badge";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Frame } from "@/components/brand/frame";
import { Reveal } from "@/components/motion/reveal";
import { Magnetic } from "@/components/motion/magnetic";
import { CursorGlow } from "@/components/motion/cursor-glow";
import { CopyButton } from "@/components/copy-button";
import { SHOWCASE_SITES } from "@/lib/showcase-sites";
import { PoleStar } from "@/components/fx/pole-star";
import { Holo } from "@/components/fx/holo";
import { CRAFT_RULES } from "@/lib/craft";

const PILLARS = [
  {
    title: "Physical separation",
    body: "Logic that can't import your UI framework, enforced by the build — not a naming convention.",
    app: "lyric-viewer",
  },
  {
    title: "One scheduler",
    body: "Every background job goes through one deliberate engine, never an ad-hoc thread per call site.",
    app: "lyric-viewer",
  },
  {
    title: "Non-destructive by default",
    body: "Edits are an overlay over an untouched original. Undo is structural, not reconstructed.",
    app: "file-viewer",
  },
  {
    title: "Trust the data",
    body: "Gatekeep structure, never content. The user's data is the user's data.",
    app: "file-viewer",
  },
  {
    title: "Measure, don't guess",
    body: "Performance claims are proven against the real thing, under real load, more than once.",
    app: "lyric-viewer",
  },
  {
    title: "Idioms stay current",
    body: "Framework footguns from stale training data get written down with their exact failure mode.",
    app: "review-grader",
  },
] as const;

const INSTALL_CMD = "npx @dhruvchoudhary/dsgn add button card";

// Excerpt only — the full prompt (verbatim, no edits) is in each showcase
// repo's README and first commit message, and in full on /showcase. This is
// a trimmed pull-quote for homepage space, not a verbatim requirement: the
// self-referential aside about screenshotting it for marketing is cut, and
// the sentence isn't left trailing off mid-thought.
const SHOWCASE_PROMPT_EXCERPT =
  "Build a standalone showcase/demo site that proves out dsgn — a real, " +
  "working example of what someone gets when they install it into a " +
  "fresh project. It needs to actually look good, not just function.";

// Real, live badge data — apps/site/scripts/generate-badge-data.mjs writes
// this from the actual registry item count at every build, so this markdown
// snippet can't drift the way a hardcoded stat already did once on this
// site (see /examples's Registry components stat fix).
const BADGE_MARKDOWN =
  "[![dsgn components](https://img.shields.io/endpoint?url=https://design.dhruvchoudhary.com/badge-data.json)](https://design.dhruvchoudhary.com/components)";
const RECIPES_BADGE_MARKDOWN =
  "[![dsgn recipes](https://img.shields.io/endpoint?url=https://design.dhruvchoudhary.com/badge-data-recipes.json)](https://design.dhruvchoudhary.com/examples)";

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-32">
      <Reveal>
        <Link
          href="/skill"
          className="group mx-auto flex w-fit items-center gap-2 rounded-full border border-accent/40 bg-accent/10 px-4 py-1.5 text-xs font-medium text-accent transition-colors duration-300 ease-fluid hover:bg-accent/20"
        >
          <span
            className="h-1.5 w-1.5 rounded-full bg-accent"
            aria-hidden="true"
          />
          New — a Claude Code Agent Skill: 7 style agents, one router
          <span className="transition-transform duration-300 ease-fluid group-hover:translate-x-0.5">
            →
          </span>
        </Link>
      </Reveal>

      <CursorGlow className="grid grid-cols-1 gap-8 rounded-[2rem] pb-10 pt-14 sm:pt-20 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:items-center md:gap-4">
        <Reveal className="min-w-0">
          <Eyebrow>Philosophy · 001</Eyebrow>
          <h1 className="display-tight mt-6 font-display text-6xl uppercase leading-[0.92] sm:text-7xl">
            A fixed point
            <br />
            for <span className="neon-headline">design decisions.</span>
          </h1>
          <p className="measure mt-6 max-w-[44ch] text-lg text-muted-foreground">
            Rules for code and for craft, each one taken from a decision that
            shipped and named with the file it lives in. Load them into any AI
            tool, hand them to Claude as a Skill, or install the components
            they produced.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Magnetic>
              <Button
                asChild
                variant="accent"
                size="lg"
                className="rounded-full px-7 shadow-glow"
              >
                <Link href="/skill">Install the Skill</Link>
              </Button>
            </Magnetic>
            <Link
              href="/philosophy"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors duration-300 ease-fluid hover:text-accent"
            >
              Read the philosophy
              <Arrow />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={150} className="min-w-0">
          <PoleStar className="mx-auto w-full max-w-[460px]" />
        </Reveal>
      </CursorGlow>

      <Reveal>
        <Holo max={3}>
          <Frame
            glow={false}
            className="grid gap-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-center"
          >
            <div className="min-w-0">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs text-muted-foreground">
                  terminal
                </p>
                <CopyButton text={INSTALL_CMD} />
              </div>
              <pre className="mt-3 overflow-x-auto font-mono text-sm text-accent">
                <code>$ {INSTALL_CMD}</code>
              </pre>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="accent">non-destructive</Badge>
                <Badge variant="outline">copy, not a dependency</Badge>
                <Badge variant="outline">shadcn-style</Badge>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              The CLI copies component <em>source</em> into your project. You
              own the file the moment it lands — edit it freely, nothing to
              eject later.
            </p>
          </Frame>
        </Holo>
      </Reveal>

      <section className="mt-32 sm:mt-40" aria-labelledby="code-rules">
        <SectionHead
          id="code-rules"
          label="Rules for code · 10"
          title="Taken from code that shipped."
          action={{ href: "/philosophy", text: "All ten, with the commits" }}
        >
          Each one came out of a real app, usually after the naive version
          broke. They hold whichever voice the UI is in.
        </SectionHead>
        <ol className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((pillar, i) => (
            <li key={pillar.title} className="min-w-0">
              <Reveal delay={i * 60} className="h-full">
                <Holo max={5}>
                  <Frame className="flex h-full flex-col" glow={false}>
                    <span className="label-caps font-mono text-muted-foreground">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="display-tight mt-3 font-display text-2xl uppercase leading-none">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {pillar.body}
                    </p>
                    <Link
                      href={`/case-studies/${pillar.app}`}
                      className="group label-caps mt-auto inline-flex items-center gap-1.5 pt-6 font-mono text-accent"
                    >
                      shipped in {pillar.app}
                      <Arrow />
                    </Link>
                  </Frame>
                </Holo>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-32 sm:mt-40" aria-labelledby="craft-rules">
        <SectionHead
          id="craft-rules"
          label={`Rules for craft · ${CRAFT_RULES.length}`}
          title="The details that stop it looking generated."
          action={{ href: "/lessons", text: "See each one demoed" }}
        >
          Gradients, shadows, corners, type and motion. This site follows every
          one of them; each lesson says where.
        </SectionHead>
        <Reveal>
          <ol className="mt-12 grid grid-cols-1 border-t border-border sm:grid-cols-2">
            {CRAFT_RULES.map((rule, i) => (
              <li key={rule.slug} className="min-w-0 border-b border-border sm:odd:border-r sm:odd:pr-8 sm:even:pl-8">
                <Link
                  href={`/lessons#${rule.slug}`}
                  className="group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 py-5"
                >
                  <span className="pt-0.5 font-mono text-xs text-muted-foreground transition-colors duration-300 ease-fluid group-hover:text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-medium text-foreground transition-colors duration-300 ease-fluid group-hover:text-accent">
                        {rule.title}
                      </span>
                      <span className="label-caps shrink-0 font-mono text-[10px] text-muted-foreground">
                        {rule.tag}
                      </span>
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {rule.rule}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <Reveal>
        <CursorGlow className="mt-32 rounded-[2rem] py-4 sm:mt-40">
          <SectionHead
            label="Built with dsgn, not just demoed with it"
            title="One prompt. A real app."
          >
            {SHOWCASE_SITES.length === 1
              ? `${SHOWCASE_SITES[0].name} — a genuine external project, installing this registry from npm like any other consumer, shipped from a single prompt to a design-focused Claude Code agent.`
              : `${SHOWCASE_SITES.length} genuine external projects, each installing this registry from npm like any other consumer, each shipped from one prompt to a design-focused Claude Code agent.`}
          </SectionHead>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {SHOWCASE_SITES.map((site, i) => (
              <Link
                key={site.slug}
                href={site.liveHref}
                className={`group block min-w-0 ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"} ${i === SHOWCASE_SITES.length - 1 && SHOWCASE_SITES.length % 2 ? "sm:col-span-2 lg:col-span-2" : ""}`}
              >
                <Holo>
                  <Frame className="h-full overflow-hidden p-0" glow={false}>
                    <div className="relative aspect-[8/5] w-full bg-muted">
                      <Image
                        src={site.screenshot}
                        alt={`${site.name} — ${site.tagline}`}
                        fill
                        sizes="(min-width: 1024px) 480px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover object-top transition-transform duration-500 ease-fluid group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display text-base uppercase">
                          {site.name}
                        </p>
                        <Badge
                          variant="outline"
                          className="shrink-0 text-[10px]"
                        >
                          {site.voice}
                        </Badge>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
                        {site.tagline}
                      </p>
                    </div>
                  </Frame>
                </Holo>
              </Link>
            ))}
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="font-mono text-xs text-muted-foreground">
                the prompt, in short
              </p>
              <blockquote className="measure mt-3 border-l-2 border-accent/40 pl-4 text-sm italic text-muted-foreground">
                &ldquo;{SHOWCASE_PROMPT_EXCERPT}&rdquo;
              </blockquote>
            </div>
            <Magnetic>
              <Button asChild variant="accent" className="rounded-full px-6">
                <Link href="/showcase">See the full prompts →</Link>
              </Button>
            </Magnetic>
          </div>
        </CursorGlow>
      </Reveal>

      <Reveal>
        <details className="group/embed mt-24 border-t border-border pt-6">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
            Embed the live component count
            <span
              aria-hidden="true"
              className="font-mono text-muted-foreground transition-transform duration-300 ease-fluid group-open/embed:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="mt-2 text-sm text-muted-foreground">
            Backed by the real registry — updates itself on every build, never a
            stale number.
          </p>
          {[BADGE_MARKDOWN, RECIPES_BADGE_MARKDOWN].map((md) => (
            <div key={md} className="relative mt-3">
              <pre className="overflow-x-auto rounded-xl border border-border bg-card p-4 pr-14 font-mono text-xs text-accent">
                <code>{md}</code>
              </pre>
              <div className="absolute right-3 top-3">
                <CopyButton text={md} />
              </div>
            </div>
          ))}
        </details>
      </Reveal>
    </div>
  );
}

function Arrow() {
  // Sits 1px low: an arrow's weight is on its shaft, so box-centred it
  // looks high (craft rule "optical-alignment").
  return (
    <span
      aria-hidden="true"
      className="translate-y-px font-sans tracking-normal transition-transform duration-300 ease-fluid group-hover:translate-x-1"
    >
      →
    </span>
  );
}

function SectionHead({
  id,
  label,
  title,
  action,
  children,
}: {
  id?: string;
  label: string;
  title: string;
  action?: { href: string; text: string };
  children: React.ReactNode;
}) {
  // Tight inside the group (label → title → lead), generous between
  // sections (craft rule "proximity").
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
      <div className="min-w-0">
        <p className="label-caps font-mono text-accent">{label}</p>
        <h2
          id={id}
          className="display-tight mt-3 font-display text-4xl uppercase leading-[0.95] sm:text-5xl"
        >
          {title}
        </h2>
        <p className="measure mt-4 text-muted-foreground">{children}</p>
      </div>
      {action ? (
        <Link
          href={action.href}
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground transition-colors duration-300 ease-fluid hover:text-accent"
        >
          {action.text}
          <Arrow />
        </Link>
      ) : null}
    </div>
  );
}
