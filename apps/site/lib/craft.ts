/**
 * The twelve visual-craft rules, as data. One list feeds three places so they
 * can't drift apart: the /lessons page (each rule with its live demo), the
 * home page's rule index, and philosophy/visual-craft.md links back here by
 * slug. `applied` names where this site itself follows the rule — a rule the
 * site preaches but doesn't practise is the "vibe-coded" smell these exist to
 * remove, so every entry has to point at a real file.
 */
export type CraftTag = "Colour" | "Layout" | "Depth" | "Type" | "Motion" | "Details";

export interface CraftRule {
  slug: string;
  tag: CraftTag;
  title: string;
  rule: string;
  applied: string;
}

export const CRAFT_RULES: readonly CraftRule[] = [
  {
    slug: "oklch-gradients",
    tag: "Colour",
    title: "Gradients go through OKLCH",
    rule: "Interpolate gradients in OKLCH, never plain sRGB.",
    applied: "The page backdrop, the headline gradient and the holo card edges all interpolate `in oklch` (globals.css).",
  },
  {
    slug: "grain",
    tag: "Colour",
    title: "Add grain to big gradients",
    rule: "A large, dark, smooth gradient needs a whisper of noise.",
    applied: "A fixed `.grain-overlay` (7% fractal noise, overlay blend) dithers the aurora and mesh backdrop on every page (site-chrome.tsx).",
  },
  {
    slug: "hierarchy",
    tag: "Layout",
    title: "One loud thing per card",
    rule: "If everything is bold, nothing is. Pick the one thing to read first.",
    applied: "The home hero has one filled button; the second action is a quiet text link.",
  },
  {
    slug: "proximity",
    tag: "Layout",
    title: "Space shows what belongs together",
    rule: "Tight inside a group, generous between groups.",
    applied: "Home sections sit 8-10rem apart; a heading and its lead sit 1rem apart.",
  },
  {
    slug: "layered-shadows",
    tag: "Depth",
    title: "Shadows come in layers",
    rule: "Stack a tight contact shadow with a wide soft one, tinted, not black.",
    applied: "`--shadow-ambient-raw` is four tinted layers in both themes, so every Frame rests on the page.",
  },
  {
    slug: "concentric-radius",
    tag: "Details",
    title: "Nested corners are concentric",
    rule: "Inner radius = outer radius − padding.",
    applied: "Frame publishes its radius and padding; anything inside it with `.nest` derives its own corner.",
  },
  {
    slug: "text-on-colour",
    tag: "Colour",
    title: "No grey text on colour",
    rule: "On a coloured background, soften text with opacity of white, not grey.",
    applied: "Accent buttons and active filter chips use the accent's own foreground, never a grey.",
  },
  {
    slug: "measure",
    tag: "Type",
    title: "Keep lines readable",
    rule: "45-75 characters per line, line-height around 1.5-1.7 for body text.",
    applied: "Leads cap at `.measure` (62ch, 1.65 leading) and the philosophy prose at 68ch.",
  },
  {
    slug: "big-type-tracking",
    tag: "Type",
    title: "Tighten big type, loosen small caps",
    rule: "Large headings get negative tracking; tiny uppercase labels get positive tracking.",
    applied: "`.display-tight` pulls the hero in; eyebrows and labels run at 0.2em.",
  },
  {
    slug: "easing",
    tag: "Motion",
    title: "Ease out, and be quick",
    rule: "UI motion: ease-out (fast start, soft landing), 200-450ms. Never linear.",
    applied: "Every transition uses `--ease-fluid`; only ambient loops (the backdrop drift) ease in and out.",
  },
  {
    slug: "optical-alignment",
    tag: "Details",
    title: "Centre it for the eye, not the box",
    rule: "Nudge asymmetric shapes (play icons, arrows) toward their visual weight.",
    applied: "Trailing arrows in links sit a hair low and slide on hover instead of jumping.",
  },
  {
    slug: "dark-elevation",
    tag: "Depth",
    title: "In the dark, lift with light",
    rule: "On dark themes, raise surfaces by making them lighter and adding a hairline, not by adding shadow.",
    applied: "Dark glass is a step lighter than the void with a 1px top highlight; no surface is pure #000.",
  },
];

export const CRAFT_TAGS = ["Colour", "Layout", "Depth", "Type", "Motion", "Details"] as const;

export function craftRule(slug: string): CraftRule {
  const rule = CRAFT_RULES.find((r) => r.slug === slug);
  if (!rule) throw new Error(`unknown craft rule: ${slug}`);
  return rule;
}
