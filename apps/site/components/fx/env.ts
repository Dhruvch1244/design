"use client";

/**
 * Shared, dependency-free helpers for the effects layer (aurora.tsx,
 * pole-star.tsx, holo.tsx). Everything here reads live state from <html>
 * rather than React state, because the theme, accent and voice are all
 * written to <html> attributes by the pre-paint script and the pickers —
 * the effects follow whatever the Remix panel picked without a re-render.
 */

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isCoarsePointer() {
  return window.matchMedia("(pointer: coarse)").matches;
}

// Voices whose palette ignores the theme toggle (globals.css): these are
// light, or dark, under both themes.
const LIGHT_VOICES = new Set(["editorial-warm", "soft-minimal", "iron-poster"]);
const DARK_VOICES = new Set([
  "neon-cyberpunk",
  "startup",
  "terminal-phosphor",
  "arcade-synth",
  "pit-lane",
  "night-shift",
]);

export function isLightTheme() {
  const root = document.documentElement;
  const voice = root.getAttribute("data-voice") ?? "";
  if (LIGHT_VOICES.has(voice)) return true;
  if (DARK_VOICES.has(voice)) return false;
  return root.getAttribute("data-theme") === "light";
}

/** Calls `cb` whenever theme, accent or voice changes on <html>. */
export function onLookChange(cb: () => void) {
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "data-accent", "data-voice", "style"],
  });
  return () => observer.disconnect();
}

/**
 * Resolves a CSS custom property to [r, g, b] in 0..255. Canvas and WebGL
 * can't read var(--x) directly, so this paints the value onto a 1x1 canvas
 * and reads the pixel back — that also resolves color-mix() and any other
 * syntax the browser understands, which a hex parser wouldn't.
 */
const probe =
  typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null;

export function cssColor(name: string, fallback: [number, number, number]): [number, number, number] {
  if (!probe) return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!raw) return fallback;
  probe.clearRect(0, 0, 1, 1);
  probe.fillStyle = "#000";
  probe.fillStyle = raw;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return [r, g, b];
}
