// Real, separately-built sites that install dsgn from npm like any other
// consumer would — proof of what the registry produces in a fresh project,
// not a demo page inside this site's own component gallery. Each one is a
// genuine external repo; /showcase links out to both the live embed and the
// repo, and the repo itself carries the exact prompt that built it (its
// README and its first commit message, verbatim, no edits).
export interface ShowcaseSite {
  slug: string;
  name: string;
  org: string;
  tagline: string;
  category: string;
  voice: string;
  componentCount: number;
  liveHref: string;
  repoHref: string;
  screenshot: string;
  /** Built inside this monorepo from the registry's own source (components/dsgn)
   *  rather than as a separate repo installing from npm; repoHref then points
   *  at its folder here. */
  inRepo?: boolean;
  // Verbatim, no edits — the same text given to the agent that built the
  // site, byte-for-byte identical to what's in the repo's own README and
  // first commit message, with one deliberate exception: the literal local
  // filesystem path each prompt was dispatched from (a real Windows
  // username + directory) is redacted to `~/workspace/...`. That's a
  // machine-local implementation detail, not part of the actual brief —
  // redacting it doesn't change what was asked for. Never paraphrase
  // anything else in this field.
  prompt: string;
}

export const SHOWCASE_SITES: ShowcaseSite[] = [
  {
    slug: "halyard",
    name: "Halyard",
    org: "Northbridge Labs",
    tagline:
      "A fictional product-analytics workspace — five views, a hand-drawn traffic chart, and a filterable event schema registry.",
    category: "SaaS analytics dashboard",
    voice: "corporate",
    componentCount: 29,
    liveHref: "/design-analytics",
    repoHref: "https://github.com/Dhruvch1244/dsgn-showcase-analytics",
    screenshot: "/showcase/halyard.png",
    prompt: `Build a standalone showcase/demo site that proves out dsgn, a copy-paste component registry + design-philosophy Claude Code skill published on npm as @dhruvchoudhary/dsgn (source monorepo at ~/workspace/Design, live registry served from https://design.dhruvchoudhary.com/r, docs/marketing site at https://design.dhruvchoudhary.com). The goal is a real, working example of what someone gets when they install dsgn into a fresh project — this will eventually be screenshotted and used to advertise the tool alongside the prompt/skill that built it, so it needs to actually look good, not just function.

Where to build it: a brand-new standalone Next.js project in a fresh sibling directory, ~/workspace/dsgn-showcase-analytics — NOT inside the ~/workspace/Design monorepo. This needs to be a genuine external consumer of the published package (npx @dhruvchoudhary/dsgn add <component>), not an internal workspace shortcut — that's the actual point of building it as a separate project: it's the first real end-to-end test of someone installing this tool fresh.

Concept — read this carefully, it's a hard constraint: an ORIGINAL SaaS analytics dashboard UI for an invented product with an invented name. Real, plausible-looking content (metrics, chart placeholders, a data table of rows, filters) is fine and expected — but do NOT use any real company's name, logo, actual brand colors, or copied marketing copy. Nothing that could read as "this is secretly Stripe's dashboard" or similar. Invent the product name and all copy yourself.

Stack: Next.js (App Router), React, Tailwind CSS v4, TypeScript — same stack as the source monorepo, so the installed dsgn components work without adaptation. Scaffold it fresh (create-next-app or equivalent with Tailwind v4 + TypeScript + App Router).

Style voice: use the corporate voice (Apple/Google/Next.js-inspired: neutral, restrained, near-invisible shadows) — read philosophy/ and skills/dsgn/agents/corporate.md in the source monorepo for its real documented rules before styling anything, don't guess at what "corporate" means. The source monorepo's apps/site/app/globals.css also has real CSS custom-property values for every voice/accent if you want a concrete starting palette — the philosophy docs still take precedence for the actual design rules.

Install real components via the real CLI (npx @dhruvchoudhary/dsgn init then npx @dhruvchoudhary/dsgn add <component> <component> ...) — this is dogfooding, don't hand-copy component source files. Build a dashboard that plausibly uses a good spread of the 36-component registry: sidebar/top nav, stat cards, a data table with row actions, filter controls (a Combobox or Select, a ToggleGroup, maybe a Slider for a range filter), a Sheet or Dialog for a settings/detail panel, Tabs for switching between views, a Toast for confirming an action, Tooltips on icon-only buttons, and a command palette (Command/CommandDialog) for search — check skills/dsgn/reference/component-registry.md in the source monorepo for the full real list and real prop signatures before using any component; don't invent props that don't exist.

Verify before reporting done: dev server runs with no console/page errors, tsc --noEmit clean, visually reviewed at both a desktop (1280px+) and phone (390px) viewport — check for horizontal overflow or broken layouts at mobile width specifically. Use Playwright (already available via npx playwright) or the Chrome extension tools if connected, whichever is faster to set up.

Do not commit, push, or deploy anything — this is local-only for now, I'll review it with the user before any of that. When done, report back: what you built, which components you installed, any real bugs or friction you hit in the actual dsgn CLI/registry while dogfooding it (this is valuable signal for the tool itself, distinct from the showcase site's own quality), and the local dev server URL/port so it can be reviewed. Keep the final report under 400 words — I don't need a blow-by-blow, I need the outcome and anything that surprised you.`,
  },
  {
    slug: "alcove",
    name: "Alcove",
    org: "Fernway Studio",
    tagline:
      "A fictional planning tool for a small product team — a Kanban board, a grouped list, and a person-lane timeline, all sharing one non-destructive overlay model.",
    category: "Project / Kanban board",
    voice: "soft-minimal",
    componentCount: 25,
    liveHref: "/design-tasks",
    repoHref: "https://github.com/Dhruvch1244/dsgn-showcase-tasks",
    screenshot: "/showcase/alcove.png",
    prompt: `Build a standalone showcase/demo site that proves out dsgn, a copy-paste component registry + design-philosophy Claude Code skill published on npm as @dhruvchoudhary/dsgn (source monorepo at ~/workspace/Design, live registry served from https://design.dhruvchoudhary.com/r, docs/marketing site at https://design.dhruvchoudhary.com). This is showcase #4 of 5 — the first, "Halyard" (a SaaS analytics dashboard in the corporate voice), already shipped at ~/workspace/dsgn-showcase-analytics and is live at https://design.dhruvchoudhary.com/design-analytics — skim its README for the pattern (don't copy its content, it's a different concept). The goal is a real, working example of what someone gets when they install dsgn into a fresh project — this will be screenshotted and used to advertise the tool alongside the prompt that built it, so it needs to actually look good, not just function.

Where to build it: a brand-new standalone Next.js project in a fresh sibling directory, ~/workspace/dsgn-showcase-tasks — NOT inside the ~/workspace/Design monorepo. This must be a genuine external consumer of the published package (npx @dhruvchoudhary/dsgn add <component>), not a hand-copied shortcut.

Concept — hard constraint: an ORIGINAL project/task management tool for an invented product with an invented name (do not reuse "Halyard" or "Northbridge Labs"). A Kanban-style board (columns: e.g. Backlog/In Progress/Review/Done), task cards with assignees/labels/due dates, a task detail view. Real, plausible-looking content (task titles, people, labels) is fine and expected — but do NOT use any real company's name, logo, actual brand colors, or copied copy. Nothing that could read as a clone of a specific real tool's (Linear, Trello, Jira, Asana, etc.) exact branding — an original visual identity in this functional category is fine and expected, a copy of one specific real tool's brand is not.

Stack: Next.js (App Router), React, Tailwind CSS v4, TypeScript — same stack as the source monorepo. Scaffold fresh via create-next-app with Tailwind v4 + TypeScript + App Router.

Style voice: use the soft-minimal voice — read philosophy/ and skills/dsgn/agents/soft-minimal.md in the source monorepo for its real documented rules before styling anything. The source monorepo's apps/site/app/globals.css has real CSS custom-property values for the soft-minimal voice under [data-voice="soft-minimal"] if you want a concrete starting palette — the philosophy docs still take precedence for the actual rules.

Install real components via the real CLI (npx @dhruvchoudhary/dsgn init then npx @dhruvchoudhary/dsgn add <component> <component> ...) — dogfooding, don't hand-copy source. Halyard already exercised Table, Combobox, Toast, Sheet, ToggleGroup, Slider, Progress, Command heavily — for this app, lean toward a different spread so the 5 showcases collectively cover the registry: DropdownMenu, Context Menu (card right-click actions), Avatar/AvatarFallback (assignees), Progress (subtask completion), Checkbox (subtask list), Tabs (board/list/timeline view switcher), Command or CommandDialog (quick-add / jump-to-task), Sheet or Dialog (task detail panel), HoverCard (assignee preview on hover), ScrollArea (each Kanban column's scrollable card list), Collapsible (collapsed subtask groups), Badge (labels/priority), Separator. Check skills/dsgn/reference/component-registry.md in the source monorepo for the full real list and real prop signatures before using any component; don't invent props that don't exist.

Verify before reporting done: dev server runs with no console/page errors, tsc --noEmit clean, visually reviewed at both a desktop (1280px+) and phone (390px) viewport — check for horizontal overflow or broken layouts at mobile width specifically (a Kanban board is a real mobile-layout challenge — decide deliberately how it degrades, don't just let columns overflow silently). Use Playwright.

Do not commit, push, or deploy anything — this is local-only for now, I'll review it before any of that. When done, report back: what you built (product name, concept), which components you installed, the local dev server URL/port for review, and any real bugs or friction you hit in the actual dsgn CLI/registry while dogfooding it (distinct signal from the showcase's own quality — flag these clearly, they may need fixing upstream). Keep the final report under 400 words.`,
  },
  {
    slug: "thrum",
    name: "Thrum",
    org: "Thrum",
    tagline:
      "A fictional community feed — pulses, sparks, echoes, and rooms — with a live accent-preset switcher that reskins every installed component from one attribute.",
    category: "Social / community feed",
    voice: "startup",
    componentCount: 28,
    liveHref: "/design-social",
    repoHref: "https://github.com/Dhruvch1244/dsgn-showcase-social",
    screenshot: "/showcase/thrum.png",
    prompt: `Build a standalone showcase/demo site that proves out dsgn, a copy-paste component registry + design-philosophy Claude Code skill published on npm as @dhruvchoudhary/dsgn (source monorepo at ~/workspace/Design, live registry served from https://design.dhruvchoudhary.com/r, docs/marketing site at https://design.dhruvchoudhary.com). This is showcase #2 of 5 — the first, "Halyard" (a SaaS analytics dashboard in the corporate voice), already shipped at ~/workspace/dsgn-showcase-analytics and is live at https://design.dhruvchoudhary.com/design-analytics — skim its README for the pattern (don't copy its content, it's a different concept). The goal is a real, working example of what someone gets when they install dsgn into a fresh project — this will be screenshotted and used to advertise the tool alongside the prompt that built it, so it needs to actually look good, not just function.

Where to build it: a brand-new standalone Next.js project in a fresh sibling directory, ~/workspace/dsgn-showcase-social — NOT inside the ~/workspace/Design monorepo. This must be a genuine external consumer of the published package (npx @dhruvchoudhary/dsgn add <component>), not a hand-copied shortcut.

Concept — hard constraint: an ORIGINAL social/community feed app for an invented product with an invented name (do not reuse "Halyard" or "Northbridge Labs"). Think a Twitter/Bluesky/Discord-adjacent community app — a feed, posts, replies, profiles, notifications. Real, plausible-looking content (usernames, post text, timestamps, reaction counts) is fine and expected — but do NOT use any real company's name, logo, actual brand colors, or copied copy. Nothing that could read as a clone of a specific real app's branding.

Stack: Next.js (App Router), React, Tailwind CSS v4, TypeScript — same stack as the source monorepo. Scaffold fresh via create-next-app with Tailwind v4 + TypeScript + App Router.

Style voice: use the startup voice — read philosophy/ and skills/dsgn/agents/startup.md in the source monorepo for its real documented rules before styling anything (dark, gradient-accented, oversized confident type, per its own description — but verify against the actual file, don't guess). The source monorepo's apps/site/app/globals.css has real CSS custom-property values for the startup voice under [data-voice="startup"] if you want a concrete starting palette — the philosophy docs still take precedence for the actual rules.

Install real components via the real CLI (npx @dhruvchoudhary/dsgn init then npx @dhruvchoudhary/dsgn add <component> <component> ...) — dogfooding, don't hand-copy source. Halyard already exercised Table, Combobox, Toast, Sheet, ToggleGroup, Slider, Progress, Command heavily — for this app, lean toward a different spread so the 5 showcases collectively cover the registry: Avatar, HoverCard (profile preview on hover), Tabs (feed/replies/likes), Dialog or Sheet (compose post, or post detail), Toast (post confirmation), Popover (reaction picker), ScrollArea (a sidebar or notification panel), Skeleton (loading feed state), EmptyState (empty notifications), Toggle (like button — the singular Toggle, not ToggleGroup), Collapsible (collapsed reply threads), Context Menu (post options — copy link, mute, report), DropdownMenu. Check skills/dsgn/reference/component-registry.md in the source monorepo for the full real list and real prop signatures before using any component; don't invent props that don't exist.

Verify before reporting done: dev server runs with no console/page errors, tsc --noEmit clean, visually reviewed at both a desktop (1280px+) and phone (390px) viewport — check for horizontal overflow or broken layouts at mobile width specifically. Use Playwright (available via npx playwright).

README: write one following the pattern of dsgn-showcase-analytics/README.md (skim it for structure/tone, don't copy content) — what it is, that it's fictional, how it was built (the real npx @dhruvchoudhary/dsgn add ... command list), the style voice, structure table, any local edits to installed components with real reasons.

Do not commit, push, or deploy anything — this is local-only for now, I'll review it before any of that. When done, report back: what you built (product name, concept), which components you installed, the local dev server URL/port for review, and any real bugs or friction you hit in the actual dsgn CLI/registry while dogfooding it (distinct signal from the showcase's own quality — flag these clearly, they may need fixing upstream). Keep the final report under 400 words.`,
  },
  {
    slug: "sableroot",
    name: "Sableroot",
    org: "Sableroot",
    tagline:
      "A fictional small-batch coffee roastery — catalog, cart, and checkout across a genuine multi-page storefront, in the editorial-warm voice.",
    category: "E-commerce storefront",
    voice: "editorial-warm",
    componentCount: 21,
    liveHref: "/design-shop",
    repoHref: "https://github.com/Dhruvch1244/dsgn-showcase-shop",
    screenshot: "/showcase/sableroot.png",
    prompt: `Build a standalone showcase/demo site that proves out \`dsgn\`, a copy-paste component registry + design-philosophy Claude Code skill published on npm as \`@dhruvchoudhary/dsgn\` (source monorepo at ~/workspace/Design, live registry served from https://design.dhruvchoudhary.com/r, docs/marketing site at https://design.dhruvchoudhary.com). This is showcase #3 of 5 — the first, "Halyard" (a SaaS analytics dashboard in the \`corporate\` voice), already shipped at ~/workspace/dsgn-showcase-analytics and is live at https://design.dhruvchoudhary.com/design-analytics — skim its README for the pattern (don't copy its content, it's a different concept). The goal is a real, working example of what someone gets when they install \`dsgn\` into a fresh project — this will be screenshotted and used to advertise the tool alongside the prompt that built it, so it needs to actually look good, not just function.

**Where to build it**: a brand-new standalone Next.js project in a fresh sibling directory, \`~/workspace/dsgn-showcase-shop\` — NOT inside the \`~/workspace/Design\` monorepo. This must be a genuine external consumer of the published package (\`npx @dhruvchoudhary/dsgn add <component>\`), not a hand-copied shortcut.

**Concept — hard constraint**: an ORIGINAL e-commerce storefront for an invented product brand with an invented name (do not reuse "Halyard" or "Northbridge Labs"). A product listing/catalog page, product detail view, cart, checkout-ish flow — pick a plausible product category (e.g. home goods, outdoor gear, coffee/food, apparel — your call) and invent the brand around it. Real, plausible-looking content (product names, prices, descriptions) is fine and expected — but do NOT use any real company's name, logo, actual brand colors, product photography, or copied copy. Use plain colored/gradient placeholder blocks or simple SVG illustrations instead of real product photos — nothing that could read as scraped from a real retailer.

**Stack**: Next.js (App Router), React, Tailwind CSS v4, TypeScript — same stack as the source monorepo. Scaffold fresh via \`create-next-app\` with Tailwind v4 + TypeScript + App Router.

**Style voice**: use the \`editorial-warm\` voice — read \`philosophy/\` and \`skills/dsgn/agents/editorial-warm.md\` in the source monorepo for its real documented rules before styling anything. The source monorepo's \`apps/site/app/globals.css\` has real CSS custom-property values for the \`editorial-warm\` voice under \`[data-voice="editorial-warm"]\` if you want a concrete starting palette — the philosophy docs still take precedence for the actual rules.

**Install real components via the real CLI** (\`npx @dhruvchoudhary/dsgn init\` then \`npx @dhruvchoudhary/dsgn add <component> <component> ...\`) — dogfooding, don't hand-copy source. Halyard already exercised Table, Combobox, Toast, Sheet, ToggleGroup, Slider, Progress, Command heavily — for *this* app, lean toward a different spread so the 5 showcases collectively cover the registry: Card, Badge, Tabs (product details/specs/reviews), Accordion (FAQ / shipping info), Select (size/color variant), RadioGroup (delivery option), ToggleGroup (filter chips — category, in-stock), Sheet (cart drawer), Dialog (quick-view modal), Breadcrumb (category navigation), Pagination (product grid), Separator, Skeleton (loading product cards). Check \`skills/dsgn/reference/component-registry.md\` in the source monorepo for the full real list and real prop signatures before using any component; don't invent props that don't exist.

**Verify before reporting done**: dev server runs with no console/page errors, \`tsc --noEmit\` clean, visually reviewed at both a desktop (1280px+) and phone (390px) viewport — check for horizontal overflow or broken layouts at mobile width specifically. Use Playwright (available via \`npx playwright\`).

**README**: write one following the pattern of \`~/workspace/dsgn-showcase-analytics/README.md\` (skim it for structure/tone, don't copy content) — what it is, that it's fictional, how it was built (the real \`npx @dhruvchoudhary/dsgn add ...\` command list), the style voice, structure table, any local edits to installed components with real reasons.

**Do not commit, push, or deploy anything** — this is local-only for now, I'll review it before any of that. When done, report back: what you built (product name, concept), which components you installed, the local dev server URL/port for review, and any real bugs or friction you hit in the actual \`dsgn\` CLI/registry while dogfooding it (distinct signal from the showcase's own quality — flag these clearly, they may need fixing upstream). Keep the final report under 400 words.`,
  },
  {
    slug: "voltgate",
    name: "VOLTGATE",
    org: "Redshift Interactive",
    tagline:
      "A fictional edge API developer console — keys, webhooks, request logs, and feature flags, in the loudest of the seven voices applied to the densest kind of surface.",
    category: "Developer / API console",
    voice: "neon-cyberpunk",
    componentCount: 29,
    liveHref: "/design-console",
    repoHref: "https://github.com/Dhruvch1244/dsgn-showcase-console",
    screenshot: "/showcase/voltgate.png",
    prompt: `Build a standalone showcase/demo site that proves out \`dsgn\`, a copy-paste component registry + design-philosophy Claude Code skill published on npm as \`@dhruvchoudhary/dsgn\` (source monorepo at ~/workspace/Design, live registry served from https://design.dhruvchoudhary.com/r, docs/marketing site at https://design.dhruvchoudhary.com). This is showcase #5 of 5 — the first, "Halyard" (a SaaS analytics dashboard in the \`corporate\` voice), already shipped at ~/workspace/dsgn-showcase-analytics and is live at https://design.dhruvchoudhary.com/design-analytics — skim its README for the pattern (don't copy its content, it's a different concept). The goal is a real, working example of what someone gets when they install \`dsgn\` into a fresh project — this will be screenshotted and used to advertise the tool alongside the prompt that built it, so it needs to actually look good, not just function.

**Where to build it**: a brand-new standalone Next.js project in a fresh sibling directory, \`~/workspace/dsgn-showcase-console\` — NOT inside the \`~/workspace/Design\` monorepo. This must be a genuine external consumer of the published package (\`npx @dhruvchoudhary/dsgn add <component>\`), not a hand-copied shortcut.

**Concept — hard constraint**: an ORIGINAL developer/API admin console for an invented product with an invented name (do not reuse "Halyard" or "Northbridge Labs") — think an API-keys/webhooks/logs/feature-flags management console for a developer platform (like a Stripe/Vercel/Supabase-style dashboard, but its own original invented brand, not a copy of any of those). API key list with reveal/rotate/revoke actions, a webhook delivery log table, feature-flag toggles, request logs. Real, plausible-looking content (endpoint names, status codes, timestamps, API key prefixes) is fine and expected — but do NOT use any real company's name, logo, actual brand colors, or copied copy.

**Stack**: Next.js (App Router), React, Tailwind CSS v4, TypeScript — same stack as the source monorepo. Scaffold fresh via \`create-next-app\` with Tailwind v4 + TypeScript + App Router.

**Style voice**: use the \`neon-cyberpunk\` voice — read \`philosophy/\` and \`skills/dsgn/agents/neon-cyberpunk.md\` in the source monorepo for its real documented rules before styling anything — this is the boldest/most saturated of the 7 voices, follow its actual documented rules rather than softening it into something safer. The source monorepo's \`apps/site/app/globals.css\` has real CSS custom-property values for the \`neon-cyberpunk\` voice under \`[data-voice="neon-cyberpunk"]\` if you want a concrete starting palette — the philosophy docs still take precedence for the actual rules. Despite the bold aesthetic, this is still a real dev tool — information density, table legibility, and clear status/error states matter more here than in any of the other 4 showcases; don't let the voice's boldness compromise actual usability of a data-dense admin surface.

**Install real components via the real CLI** (\`npx @dhruvchoudhary/dsgn init\` then \`npx @dhruvchoudhary/dsgn add <component> <component> ...\`) — dogfooding, don't hand-copy source. Halyard already exercised Table, Combobox, Toast, Sheet, ToggleGroup, Slider, Progress, Command heavily — for *this* app, lean toward a different spread so the 5 showcases collectively cover the registry: Switch (feature-flag toggles), AlertDialog (confirm destructive actions — revoke key, delete webhook), Tabs (Keys/Webhooks/Logs/Flags sections), Tooltip (info icons, truncated values), Badge (status codes, environment tags), ContextMenu (row actions), DropdownMenu, Card, Separator, Skeleton (loading table rows), EmptyState (no webhooks configured yet), Accordion (expandable log entry details), Table + Pagination. Check \`skills/dsgn/reference/component-registry.md\` in the source monorepo for the full real list and real prop signatures before using any component; don't invent props that don't exist.

**Verify before reporting done**: dev server runs with no console/page errors, \`tsc --noEmit\` clean, visually reviewed at both a desktop (1280px+) and phone (390px) viewport — check for horizontal overflow or broken layouts at mobile width specifically (dense tables are a real mobile challenge — decide deliberately how they degrade). Use Playwright (available via \`npx playwright\`).

**README**: write one following the pattern of \`~/workspace/dsgn-showcase-analytics\\README.md\` (skim it for structure/tone, don't copy content) — what it is, that it's fictional, how it was built (the real \`npx @dhruvchoudhary/dsgn add ...\` command list), the style voice, structure table, any local edits to installed components with real reasons.

**Do not commit, push, or deploy anything** — this is local-only for now, I'll review it before any of that. When done, report back: what you built (product name, concept), which components you installed, the local dev server URL/port for review, and any real bugs or friction you hit in the actual \`dsgn\` CLI/registry while dogfooding it (distinct signal from the showcase's own quality — flag these clearly, they may need fixing upstream). Keep the final report under 400 words.`,
  },
  {
    slug: "driftline",
    name: "Driftline",
    org: "Parallax Works",
    tagline:
      "A fictional edge-deploy console — live deploys, a rollout sheet with build logs, region health, and a ship dialog, in frosted glass over a dark sky.",
    category: "Edge deploy console",
    voice: "glass-dark-cyan",
    componentCount: 13,
    liveHref: "/design-deploy",
    repoHref: "https://github.com/Dhruvch1244/design/tree/main/apps/site/components/design-deploy",
    screenshot: "/showcase/driftline.png",
    inRepo: true,
    prompt: `Build a one-prompt showcase site for dsgn in the glass-dark-cyan voice: Driftline, an edge-deploy console for an invented company, Parallax Works.

Where: inside the dsgn monorepo itself, as a standalone route at apps/site/app/design-deploy with its client code in apps/site/components/design-deploy (the site's own nav, footer and backdrop skip every /design-* route, so it renders as its own app). Use only the registry's own components from apps/site/components/dsgn: that folder is the source \`npx @dhruvchoudhary/dsgn add\` copies, so this is the same code a consumer installs. Scope every token under [data-showcase="driftline"] (on :root:has(...) so Radix portals get them too); nothing may leak into the rest of the site, and the site's voice switcher must not leak into this page.

Concept, a hard constraint: an ORIGINAL product with an invented name, organisation and copy. Plausible content is expected; no real company names, logos, brand colours or copied marketing copy.

Style: the glass-dark-cyan voice (the flagship). Read skills/dsgn/agents/glass-dark-cyan.md and philosophy/ before styling anything and follow its real rules for palette, typography, backdrop, borders and shadows, and motion; don't soften it into something safer. Bebas Neue display, Hanken body, JetBrains Mono for meta; one cyan accent used sparingly; floating blurred glass panels over a soft gradient sky (solid on touch devices, where blur is expensive).

Must include: a floating glass-pill header, a 24-hour request chart drawn from plain elements, four stat tiles, Tabs between a filterable deploy list and region cards with load bars, a Sheet with rollout progress and a build log when a deploy is clicked, a Dialog to start a deploy (Select, Input, Switch) that confirms with a Toast, and a working ⌘K that focuses the filter.

Verify before reporting done: tsc and lint clean, no console or page errors, rendered and looked at in headless Chrome at desktop 1440x900 and phone 390x844 with no horizontal overflow at 390px, a prefers-reduced-motion path for every animation, and a 1280x800 @2x screenshot saved to apps/site/public/showcase/driftline.png. Keep it to a single focused page that works, not a sprawling app.`,
  },
  {
    slug: "grit",
    name: "Grit",
    org: "Four people and a VPS",
    tagline:
      "Release notes for a fictional sync CLI — install tabs with copy, a breaking-change notice, filterable releases, and every flag in one table. Black, white, one yellow.",
    category: "CLI release notes",
    voice: "brutalist-mono",
    componentCount: 6,
    liveHref: "/design-changelog",
    repoHref: "https://github.com/Dhruvch1244/design/tree/main/apps/site/components/design-changelog",
    screenshot: "/showcase/grit.png",
    inRepo: true,
    prompt: `Build a one-prompt showcase site for dsgn in the brutalist-mono voice: Grit, the release-notes page of an invented command-line file-sync tool.

Where: inside the dsgn monorepo itself, as a standalone route at apps/site/app/design-changelog with its client code in apps/site/components/design-changelog (the site's own nav, footer and backdrop skip every /design-* route, so it renders as its own app). Use only the registry's own components from apps/site/components/dsgn: that folder is the source \`npx @dhruvchoudhary/dsgn add\` copies, so this is the same code a consumer installs. Scope every token under [data-showcase="grit"] (on :root:has(...) so Radix portals get them too); nothing may leak into the rest of the site, and the site's voice switcher must not leak into this page.

Concept, a hard constraint: an ORIGINAL product with an invented name, organisation and copy. Plausible content is expected; no real company names, logos, brand colours or copied marketing copy.

Style: the brutalist-mono voice. Read skills/dsgn/agents/brutalist-mono.md and philosophy/ before styling anything and follow its real rules for palette, typography, backdrop, borders and shadows, and motion; don't soften it into something safer. Pure white page, pure black ink, one loud yellow used as a block fill, mono for everything including headlines, 3px borders, zero-blur offset shadows, zero radius, fast mechanical motion only.

Must include: a scrolling marquee strip, a hero with a highlighted headline, install instructions in Tabs (curl/brew/cargo) with a copy button that toasts, a breaking-changes Alert, releases in an Accordion filterable by change kind, a Table of every flag, and a plain-text email signup.

Verify before reporting done: tsc and lint clean, no console or page errors, rendered and looked at in headless Chrome at desktop 1440x900 and phone 390x844 with no horizontal overflow at 390px, a prefers-reduced-motion path for every animation, and a 1280x800 @2x screenshot saved to apps/site/public/showcase/grit.png. Keep it to a single focused page that works, not a sprawling app.`,
  },
  {
    slug: "burrow",
    name: "Burrow",
    org: "A homelab",
    tagline:
      "A fictional homelab monitor you drive from a prompt — hosts, live bars, a process table and a working shell with help, hosts, top, wake and clear.",
    category: "Homelab monitor",
    voice: "terminal-phosphor",
    componentCount: 5,
    liveHref: "/design-terminal",
    repoHref: "https://github.com/Dhruvch1244/design/tree/main/apps/site/components/design-terminal",
    screenshot: "/showcase/burrow.png",
    inRepo: true,
    prompt: `Build a one-prompt showcase site for dsgn in the terminal-phosphor world: Burrow, a homelab monitor for five invented machines on a home network.

Where: inside the dsgn monorepo itself, as a standalone route at apps/site/app/design-terminal with its client code in apps/site/components/design-terminal (the site's own nav, footer and backdrop skip every /design-* route, so it renders as its own app). Use only the registry's own components from apps/site/components/dsgn: that folder is the source \`npx @dhruvchoudhary/dsgn add\` copies, so this is the same code a consumer installs. Scope every token under [data-showcase="burrow"] (on :root:has(...) so Radix portals get them too); nothing may leak into the rest of the site, and the site's voice switcher must not leak into this page.

Concept, a hard constraint: an ORIGINAL product with an invented name, organisation and copy. Plausible content is expected; no real company names, logos, brand colours or copied marketing copy.

Style: the terminal-phosphor world. Read skills/dsgn/agents/terminal-phosphor.md and philosophy/ before styling anything and follow its real rules for palette, typography, backdrop, borders and shadows, and motion; don't soften it into something safer. One monospace for everything; phosphor green on green-black with amber as the only second colour; a faint scanline overlay is the only texture; a steps(1) blinking block cursor is the only motion.

Must include: a host list that selects a machine, CPU/memory/temperature drawn as block-character bars with Tooltips, a process table sorted by CPU, a real command prompt (help, hosts, uptime, top <host>, wake <host> with a Toast, clear, up-arrow history) plus clickable shortcuts, and a settings Dialog with a Switch.

Verify before reporting done: tsc and lint clean, no console or page errors, rendered and looked at in headless Chrome at desktop 1440x900 and phone 390x844 with no horizontal overflow at 390px, a prefers-reduced-motion path for every animation, and a 1280x800 @2x screenshot saved to apps/site/public/showcase/burrow.png. Keep it to a single focused page that works, not a sprawling app.`,
  },
  {
    slug: "streakcade",
    name: "Streakcade",
    org: "Insert Coin Club",
    tagline:
      "A fictional habit tracker played like an arcade cabinet — quests that award XP, a level bar, a high-score table and locked badges, under a striped synth sun.",
    category: "Habit tracker",
    voice: "arcade-synth",
    componentCount: 8,
    liveHref: "/design-arcade",
    repoHref: "https://github.com/Dhruvch1244/design/tree/main/apps/site/components/design-arcade",
    screenshot: "/showcase/streakcade.png",
    inRepo: true,
    prompt: `Build a one-prompt showcase site for dsgn in the arcade-synth world: Streakcade, a habit tracker where habits are quests and days are levels.

Where: inside the dsgn monorepo itself, as a standalone route at apps/site/app/design-arcade with its client code in apps/site/components/design-arcade (the site's own nav, footer and backdrop skip every /design-* route, so it renders as its own app). Use only the registry's own components from apps/site/components/dsgn: that folder is the source \`npx @dhruvchoudhary/dsgn add\` copies, so this is the same code a consumer installs. Scope every token under [data-showcase="streakcade"] (on :root:has(...) so Radix portals get them too); nothing may leak into the rest of the site, and the site's voice switcher must not leak into this page.

Concept, a hard constraint: an ORIGINAL product with an invented name, organisation and copy. Plausible content is expected; no real company names, logos, brand colours or copied marketing copy.

Style: the arcade-synth world. Read skills/dsgn/agents/arcade-synth.md and philosophy/ before styling anything and follow its real rules for palette, typography, backdrop, borders and shadows, and motion; don't soften it into something safer. Synth purple with a magenta horizon; arcade yellow, magenta and cyan as the only accents; Press Start 2P for labels and buttons only, VT323 for numbers, a clean sans for reading; 3px borders, zero-blur magenta offset shadows, cartridge corners; scanlines on screens; a striped sun and a rolling perspective grid floor behind everything (still on phones and under reduced motion).

Must include: a blinking PRESS START, today's quests as Checkboxes that add or remove XP with a Toast, an XP Progress bar and level, a New Quest Dialog (Input, difficulty Select), a high-score table, and badges with HoverCards explaining how to unlock them.

Verify before reporting done: tsc and lint clean, no console or page errors, rendered and looked at in headless Chrome at desktop 1440x900 and phone 390x844 with no horizontal overflow at 390px, a prefers-reduced-motion path for every animation, and a 1280x800 @2x screenshot saved to apps/site/public/showcase/streakcade.png. Keep it to a single focused page that works, not a sprawling app.`,
  },
  {
    slug: "platewise",
    name: "Platewise",
    org: "Chalk Hour Barbell",
    tagline:
      "A fictional strength-training log set like a gym wall poster — a week strip, tickable sets, a rest timer, records and a log-a-single dialog with an effort slider.",
    category: "Strength training log",
    voice: "iron-poster",
    componentCount: 8,
    liveHref: "/design-training",
    repoHref: "https://github.com/Dhruvch1244/design/tree/main/apps/site/components/design-training",
    screenshot: "/showcase/platewise.png",
    inRepo: true,
    prompt: `Build a one-prompt showcase site for dsgn in the iron-poster world: Platewise, a strength-training log for an invented barbell club.

Where: inside the dsgn monorepo itself, as a standalone route at apps/site/app/design-training with its client code in apps/site/components/design-training (the site's own nav, footer and backdrop skip every /design-* route, so it renders as its own app). Use only the registry's own components from apps/site/components/dsgn: that folder is the source \`npx @dhruvchoudhary/dsgn add\` copies, so this is the same code a consumer installs. Scope every token under [data-showcase="platewise"] (on :root:has(...) so Radix portals get them too); nothing may leak into the rest of the site, and the site's voice switcher must not leak into this page.

Concept, a hard constraint: an ORIGINAL product with an invented name, organisation and copy. Plausible content is expected; no real company names, logos, brand colours or copied marketing copy.

Style: the iron-poster world. Read skills/dsgn/agents/iron-poster.md and philosophy/ before styling anything and follow its real rules for palette, typography, backdrop, borders and shadows, and motion; don't soften it into something safer. Warm paper on graph paper; navy ink for text, borders and shadows; poster orange and chalk yellow; Archivo Black uppercase headlines and Archivo body; 2px ink borders, 6px 6px 0 ink shadows that turn orange as cards lift up-left; weight plates drifting up the margins on wide screens.

Must include: a poster headline, a working rest timer with a Progress bar, a seven-day ToggleGroup (rest days get an empty state), lift cards with Checkbox sets and a done count, a records list with NEW tags, and a Log-a-single Dialog (Inputs, an RPE Slider) that confirms with a Toast.

Verify before reporting done: tsc and lint clean, no console or page errors, rendered and looked at in headless Chrome at desktop 1440x900 and phone 390x844 with no horizontal overflow at 390px, a prefers-reduced-motion path for every animation, and a 1280x800 @2x screenshot saved to apps/site/public/showcase/platewise.png. Keep it to a single focused page that works, not a sprawling app.`,
  },
  {
    slug: "sector",
    name: "Sector",
    org: "Main build pool",
    tagline:
      "A fictional CI dashboard read like a race timing tower — pipelines ranked by best lap, sector colours, live runs, race-control messages and a re-run sheet.",
    category: "CI timing tower",
    voice: "pit-lane",
    componentCount: 6,
    liveHref: "/design-pitwall",
    repoHref: "https://github.com/Dhruvch1244/design/tree/main/apps/site/components/design-pitwall",
    screenshot: "/showcase/sector.png",
    inRepo: true,
    prompt: `Build a one-prompt showcase site for dsgn in the pit-lane world: Sector, a CI dashboard that reads build pipelines like a race timing tower.

Where: inside the dsgn monorepo itself, as a standalone route at apps/site/app/design-pitwall with its client code in apps/site/components/design-pitwall (the site's own nav, footer and backdrop skip every /design-* route, so it renders as its own app). Use only the registry's own components from apps/site/components/dsgn: that folder is the source \`npx @dhruvchoudhary/dsgn add\` copies, so this is the same code a consumer installs. Scope every token under [data-showcase="sector"] (on :root:has(...) so Radix portals get them too); nothing may leak into the rest of the site, and the site's voice switcher must not leak into this page.

Concept, a hard constraint: an ORIGINAL product with an invented name, organisation and copy. Plausible content is expected; no real company names, logos, brand colours or copied marketing copy.

Style: the pit-lane world. Read skills/dsgn/agents/pit-lane.md and philosophy/ before styling anything and follow its real rules for palette, typography, backdrop, borders and shadows, and motion; don't soften it into something safer. Asphalt, signal yellow and racing red; Barlow Condensed 800 italic uppercase for anything that shouts, Barlow to read, mono for gaps and times; hard edges, a 4px rule down the leader's row, a checkered strip across the top, faint speed streaks, skewed buttons that nudge right.

Must include: a Live Switch that lands a new run every few seconds (flash the row and Toast on a personal best), the tower as a table (position, pipeline, runner with a Tooltip, lint/test/build sectors coloured purple/green/yellow, best lap, gap), Tabs for a race-control message log, and a Sheet with sector bars and a re-run button.

Verify before reporting done: tsc and lint clean, no console or page errors, rendered and looked at in headless Chrome at desktop 1440x900 and phone 390x844 with no horizontal overflow at 390px, a prefers-reduced-motion path for every animation, and a 1280x800 @2x screenshot saved to apps/site/public/showcase/sector.png. Keep it to a single focused page that works, not a sprawling app.`,
  },
  {
    slug: "lull",
    name: "Lull",
    org: "A small studio",
    tagline:
      "A fictional bedtime journal — tonight's page in a dialog, past nights as polaroids, a week of sleep on a soft chart, a moon and a cat that watches your cursor.",
    category: "Bedtime journal",
    voice: "night-shift",
    componentCount: 7,
    liveHref: "/design-journal",
    repoHref: "https://github.com/Dhruvch1244/design/tree/main/apps/site/components/design-journal",
    screenshot: "/showcase/lull.png",
    inRepo: true,
    prompt: `Build a one-prompt showcase site for dsgn in the night-shift world: Lull, a bedtime journal and sleep log.

Where: inside the dsgn monorepo itself, as a standalone route at apps/site/app/design-journal with its client code in apps/site/components/design-journal (the site's own nav, footer and backdrop skip every /design-* route, so it renders as its own app). Use only the registry's own components from apps/site/components/dsgn: that folder is the source \`npx @dhruvchoudhary/dsgn add\` copies, so this is the same code a consumer installs. Scope every token under [data-showcase="lull"] (on :root:has(...) so Radix portals get them too); nothing may leak into the rest of the site, and the site's voice switcher must not leak into this page.

Concept, a hard constraint: an ORIGINAL product with an invented name, organisation and copy. Plausible content is expected; no real company names, logos, brand colours or copied marketing copy.

Style: the night-shift world. Read skills/dsgn/agents/night-shift.md and philosophy/ before styling anything and follow its real rules for palette, typography, backdrop, borders and shadows, and motion; don't soften it into something safer. A fixed indigo-to-dusk sky with twinkling stars and a moon that sinks as you scroll; mint, moon yellow and blush; Fredoka sentence-case headings, Nunito at a slightly larger body size; polaroids on warm paper that straighten on hover; large radii and soft long shadows, no hard edges anywhere.

Must include: a Write tonight's page Dialog (a mood ToggleGroup and a Textarea) that adds a polaroid and toasts, Tabs between the polaroid pages and a seven-night sleep chart with an average, and a small cat whose eyes follow the pointer and blink.

Verify before reporting done: tsc and lint clean, no console or page errors, rendered and looked at in headless Chrome at desktop 1440x900 and phone 390x844 with no horizontal overflow at 390px, a prefers-reduced-motion path for every animation, and a 1280x800 @2x screenshot saved to apps/site/public/showcase/lull.png. Keep it to a single focused page that works, not a sprawling app.`,
  },
];
