"use client";

import { useEffect, useRef } from "react";
import { selectVoice, useActiveVoice } from "@/components/voice-picker";
import {
  cssColor,
  isCoarsePointer,
  isLightTheme,
  onLookChange,
  prefersReducedMotion,
} from "./env";

/**
 * The hero's "fixed point": a pole star at the centre of a dust sphere, with
 * the seven style voices as planets on three tilted orbits. It is the
 * site's own metaphor (one fixed point, everything else moves around it)
 * and a working control: tapping a planet applies that voice to the whole
 * site, exactly like the Remix panel's voice picker.
 *
 * Canvas 2D, no dependencies. Drag spins it (with inertia); the pointer
 * tilts it slightly; it pauses off-screen. Reduced motion draws a still
 * frame and redraws only when something changes. Keyboard users get the
 * same seven choices as real buttons (visually hidden, focusable).
 */

type RGB = [number, number, number];
type V3 = [number, number, number];

const PLANETS: {
  id: string;
  label: string;
  color: RGB;
  light: RGB;
  ring: number;
  phase: number;
  size: number;
}[] = [
  {
    id: "glass-dark-cyan",
    label: "Glass",
    color: [40, 224, 236],
    light: [14, 139, 150],
    ring: 0,
    phase: 0.2,
    size: 1.25,
  },
  {
    id: "neon-cyberpunk",
    label: "Neon",
    color: [255, 46, 126],
    light: [210, 18, 102],
    ring: 0,
    phase: 3.4,
    size: 1.1,
  },
  {
    id: "editorial-warm",
    label: "Editorial",
    color: [242, 180, 94],
    light: [168, 98, 20],
    ring: 1,
    phase: 1.1,
    size: 1.05,
  },
  {
    id: "soft-minimal",
    label: "Soft",
    color: [170, 190, 255],
    light: [80, 96, 190],
    ring: 1,
    phase: 3.2,
    size: 0.95,
  },
  {
    id: "startup",
    label: "Startup",
    color: [154, 107, 255],
    light: [106, 60, 224],
    ring: 1,
    phase: 5.2,
    size: 1,
  },
  {
    id: "corporate",
    label: "Corporate",
    color: [91, 157, 255],
    light: [30, 90, 200],
    ring: 2,
    phase: 0.8,
    size: 1,
  },
  {
    id: "brutalist-mono",
    label: "Brutalist",
    color: [235, 235, 235],
    light: [30, 30, 30],
    ring: 2,
    phase: 3.9,
    size: 0.95,
  },
];

// Tilt of each orbit (about X, then Z) and its radius as a share of R.
const RINGS = [
  { rx: 1.25, rz: 0.25, r: 1.18, speed: 0.22 },
  { rx: 1.05, rz: -0.55, r: 1.5, speed: -0.15 },
  { rx: 1.45, rz: 0.9, r: 1.78, speed: 0.1 },
];

const mix = (a: RGB, b: RGB, f: number): RGB => [
  a[0] + (b[0] - a[0]) * f,
  a[1] + (b[1] - a[1]) * f,
  a[2] + (b[2] - a[2]) * f,
];
const rgba = (c: RGB, a: number) =>
  `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;

function rotX([x, y, z]: V3, a: number): V3 {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [x, y * c - z * s, y * s + z * c];
}
function rotY([x, y, z]: V3, a: number): V3 {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [x * c + z * s, y, -x * s + z * c];
}
function rotZ([x, y, z]: V3, a: number): V3 {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [x * c - y * s, x * s + y * c, z];
}

export function PoleStar({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const active = useActiveVoice();
  const activeRef = useRef(active);
  const redrawRef = useRef<() => void>(() => {});

  useEffect(() => {
    activeRef.current = active;
    redrawRef.current();
  }, [active]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const still = prefersReducedMotion();
    const coarse = isCoarsePointer();
    let W = 0,
      H = 0,
      R = 0,
      dpr = 1;
    let light = isLightTheme();
    let accent: RGB = [40, 224, 236],
      violet: RGB = [154, 107, 255],
      magenta: RGB = [255, 46, 126];
    let ink: RGB = [242, 244, 248];

    function readLook() {
      light = isLightTheme();
      accent = cssColor("--accent", [40, 224, 236]);
      violet = cssColor("--violet", [154, 107, 255]);
      magenta = cssColor("--magenta", [255, 46, 126]);
      ink = cssColor("--ink", [242, 244, 248]);
    }
    readLook();

    // Dust sphere: Fibonacci points, each with a fixed tint and twinkle phase.
    const N = coarse || window.innerWidth < 640 ? 320 : 560;
    const RING_DOTS = coarse ? 96 : 140;
    const dust: { p: V3; tint: number; tw: number; col: string }[] = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = i * 2.399963;
      const jitter = 0.82 + (((i * 7919) % 97) / 97) * 0.18;
      dust.push({
        p: [Math.cos(th) * r * jitter, y * jitter, Math.sin(th) * r * jitter],
        tint: ((i * 31) % 100) / 100,
        tw: i * 1.7,
        col: "",
      });
    }
    let ringCols: string[] = [];
    function tintDust() {
      const css = (c: RGB) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
      for (const d of dust)
        d.col = css(
          d.tint < 0.5
            ? mix(accent, violet, d.tint * 2)
            : mix(violet, magenta, (d.tint - 0.5) * 2),
        );
      ringCols = RINGS.map((_, ri) => css(mix(accent, violet, ri / 2)));
    }
    tintDust();

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      // 1.5x is plenty for soft dots on a phone and is half the pixels of 2x.
      dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
      W = rect.width;
      H = rect.height;
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);
      R = Math.min(W, H) * 0.225;
    }
    resize();

    const pitch = 0.18;
    let yaw = 0.4,
      vel = still ? 0 : 0.0028,
      tiltX = 0,
      tiltY = 0,
      ttx = 0,
      tty = 0;
    let dragging = false,
      lastX = 0,
      moved = 0;
    let hover = -1;
    let hits: { i: number; x: number; y: number; r: number }[] = [];
    let t = 0;

    function project(p: V3): { x: number; y: number; z: number; s: number } {
      let q = rotY(p, yaw + tiltY);
      q = rotX(q, pitch + tiltX);
      const persp = 6 / (6 - q[2]);
      return {
        x: W / 2 + q[0] * R * persp,
        y: H / 2 + q[1] * R * persp,
        z: q[2],
        s: persp,
      };
    }

    function ringPoint(ring: number, a: number): V3 {
      const g = RINGS[ring];
      let p: V3 = [Math.cos(a) * g.r, 0, Math.sin(a) * g.r];
      p = rotX(p, g.rx - Math.PI / 2);
      return rotZ(p, g.rz);
    }

    function draw() {
      const c = ctx!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const boost = light ? 1.35 : 1;

      // Halo behind everything, capped inside the canvas so no square edge shows.
      const halo = c.createRadialGradient(
        W / 2,
        H / 2,
        0,
        W / 2,
        H / 2,
        Math.min(W, H) * 0.5,
      );
      halo.addColorStop(0, rgba(accent, light ? 0.16 : 0.22));
      halo.addColorStop(0.45, rgba(violet, light ? 0.07 : 0.1));
      halo.addColorStop(1, rgba(violet, 0));
      c.fillStyle = halo;
      c.fillRect(0, 0, W, H);

      // Orbits: dotted, brighter in front.
      c.globalCompositeOperation = light ? "source-over" : "lighter";
      RINGS.forEach((_, ri) => {
        // One colour string per ring, opacity through globalAlpha: building
        // an rgba() string for every dot every frame was most of the cost.
        c.fillStyle = ringCols[ri];
        for (let k = 0; k < RING_DOTS; k++) {
          const pr = project(ringPoint(ri, (k / RING_DOTS) * Math.PI * 2));
          const front = (pr.z + 2) / 4;
          c.globalAlpha = (0.08 + front * 0.32) * boost;
          c.fillRect(pr.x - 0.75, pr.y - 0.75, 1.5, 1.5);
        }
      });

      // Dust sphere.
      for (const d of dust) {
        const pr = project(d.p);
        const front = (pr.z + 1) / 2;
        const tw = still ? 1 : 0.75 + 0.25 * Math.sin(t * 2 + d.tw);
        c.fillStyle = d.col;
        c.globalAlpha = Math.min(1, (0.12 + front * 0.6) * tw * boost);
        const s = (0.6 + front * 1.3) * pr.s * (light ? 1.15 : 1);
        c.fillRect(pr.x - s / 2, pr.y - s / 2, s, s);
      }

      c.globalAlpha = 1;

      // The pole star: glow, four spikes, a hot core.
      const pulse = still ? 1 : 0.92 + 0.08 * Math.sin(t * 1.6);
      const core = c.createRadialGradient(
        W / 2,
        H / 2,
        0,
        W / 2,
        H / 2,
        R * 0.55 * pulse,
      );
      core.addColorStop(0, rgba(light ? accent : [255, 255, 255], 0.95));
      core.addColorStop(0.18, rgba(accent, 0.75));
      core.addColorStop(1, rgba(accent, 0));
      c.fillStyle = core;
      c.beginPath();
      c.arc(W / 2, H / 2, R * 0.55 * pulse, 0, Math.PI * 2);
      c.fill();
      c.save();
      c.translate(W / 2, H / 2);
      c.rotate(still ? 0.2 : t * 0.08);
      for (let k = 0; k < 4; k++) {
        const len = (k % 2 ? 0.75 : 1.1) * R * pulse;
        const g = c.createLinearGradient(0, 0, len, 0);
        g.addColorStop(0, rgba(light ? accent : [255, 255, 255], 0.85));
        g.addColorStop(1, rgba(accent, 0));
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(0, -2.2);
        c.lineTo(len, 0);
        c.lineTo(0, 2.2);
        c.fill();
        c.rotate(Math.PI / 2);
      }
      c.restore();

      // Planets, back to front.
      const planets = PLANETS.map((pl, i) => {
        const g = RINGS[pl.ring];
        const pr = project(ringPoint(pl.ring, pl.phase + t * g.speed));
        return { pl, i, pr };
      }).sort((a, b) => a.pr.z - b.pr.z);

      hits = [];
      const labels: {
        pl: (typeof PLANETS)[number];
        i: number;
        pr: { x: number; y: number; z: number };
        r: number;
        col: RGB;
        front: number;
        isActive: boolean;
        isHover: boolean;
      }[] = [];
      c.globalCompositeOperation = "source-over";
      c.font = `500 ${coarse ? 11 : 11}px ui-monospace, "JetBrains Mono", monospace`;
      c.textBaseline = "middle";
      for (const { pl, i, pr } of planets) {
        const isActive = activeRef.current === pl.id;
        const isHover = hover === i;
        const col = light ? pl.light : pl.color;
        const front = (pr.z + 2) / 4;
        const r = (4 + pl.size * 4.5) * pr.s * (isHover ? 1.25 : 1);
        const a = 0.35 + front * 0.65;
        const glow = c.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, r * 3.2);
        glow.addColorStop(0, rgba(col, 0.5 * a));
        glow.addColorStop(1, rgba(col, 0));
        c.fillStyle = glow;
        c.beginPath();
        c.arc(pr.x, pr.y, r * 3.2, 0, Math.PI * 2);
        c.fill();
        const body = c.createRadialGradient(
          pr.x - r * 0.35,
          pr.y - r * 0.35,
          r * 0.1,
          pr.x,
          pr.y,
          r,
        );
        body.addColorStop(0, rgba(mix(col, [255, 255, 255], 0.55), a));
        body.addColorStop(1, rgba(col, a));
        c.fillStyle = body;
        c.beginPath();
        c.arc(pr.x, pr.y, r, 0, Math.PI * 2);
        c.fill();
        if (isActive) {
          c.strokeStyle = rgba(col, 0.9);
          c.lineWidth = 1.2;
          c.beginPath();
          c.arc(
            pr.x,
            pr.y,
            r + 5 + (still ? 0 : Math.sin(t * 3) * 1.5),
            0,
            Math.PI * 2,
          );
          c.stroke();
        }
        labels.push({ pl, i, pr, r, col, front, isActive, isHover });
        hits.push({
          i,
          x: pr.x,
          y: pr.y,
          r: Math.max(r * 2, coarse ? 22 : 14),
        });
      }
      // Labels front to back, skipping any that would overlap one already placed
      // (the active and hovered planets always win).
      labels.sort(
        (a, b) =>
          Number(b.isActive || b.isHover) - Number(a.isActive || a.isHover) ||
          b.pr.z - a.pr.z,
      );
      const placed: [number, number, number, number][] = [];
      for (const { pl, pr, r, col, front, isActive, isHover } of labels) {
        if (!(front > 0.35 || isActive || isHover)) continue;
        const label = pl.label.toUpperCase();
        const tw = c.measureText(label).width;
        const lx = pr.x > W * 0.68 ? pr.x - r - 8 - tw : pr.x + r + 8;
        const box: [number, number, number, number] = [
          lx - 4,
          pr.y - 9,
          tw + 8,
          18,
        ];
        if (
          placed.some(
            (q) =>
              box[0] < q[0] + q[2] &&
              q[0] < box[0] + box[2] &&
              box[1] < q[1] + q[3] &&
              q[1] < box[1] + box[3],
          )
        )
          continue;
        placed.push(box);
        c.fillStyle = rgba(light ? [255, 255, 255] : [7, 8, 12], 0.62);
        c.fillRect(box[0], box[1], box[2], box[3]);
        c.fillStyle = rgba(
          isActive || isHover ? col : ink,
          isActive || isHover ? 1 : 0.45 + front * 0.4,
        );
        c.fillText(label, lx, pr.y + 0.5);
      }
    }

    let raf = 0;
    let visible = true;
    let last = performance.now();
        // Idle it draws at 30fps on desktop (the turn is slow enough that it
    // doesn't show); while it's being dragged or hovered it runs at full rate.
    const idleFrame = 1000 / (coarse ? 24 : 30) - 2;
    function loop(now: number) {
      const minFrame = dragging || hover >= 0 ? 0 : idleFrame;
      if (now - last < minFrame) {
        raf = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(50, now - last);
      last = now;
      t += dt / 1000;
      if (!dragging) {
        yaw += vel * (dt / 16);
        vel += ((still ? 0 : 0.0028) - vel) * 0.02;
      }
      tiltX += (ttx - tiltX) * 0.06;
      tiltY += (tty - tiltY) * 0.06;
      draw();
      raf = requestAnimationFrame(loop);
    }
    function start() {
      cancelAnimationFrame(raf);
      if (still) {
        draw();
        return;
      }
      if (visible && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }
    redrawRef.current = () => {
      if (still) draw();
    };

    function hitTest(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      const x = e.clientX - rect.left,
        y = e.clientY - rect.top;
      for (let k = hits.length - 1; k >= 0; k--) {
        const h = hits[k];
        if ((x - h.x) ** 2 + (y - h.y) ** 2 < h.r ** 2) return h.i;
      }
      return -1;
    }
    function onDown(e: PointerEvent) {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      canvas!.setPointerCapture(e.pointerId);
    }
    function onMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      if (!coarse) {
        ttx = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
        tty = ((e.clientX - rect.left) / rect.width - 0.5) * 0.35;
      }
      if (dragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        moved += Math.abs(dx);
        yaw += dx * 0.008;
        vel = dx * 0.008;
        if (still) draw();
      } else {
        const h = hitTest(e);
        if (h !== hover) {
          hover = h;
          canvas!.style.cursor = h >= 0 ? "pointer" : "grab";
          if (still) draw();
        }
      }
    }
    function onUp(e: PointerEvent) {
      if (dragging && moved < 6) {
        const h = hitTest(e);
        if (h >= 0) selectVoice(PLANETS[h].id);
      }
      dragging = false;
    }
    function onLeave() {
      ttx = tty = 0;
      hover = -1;
    }

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      resize();
      if (still) draw();
    });
    ro.observe(canvas);
    const stopLook = onLookChange(() => {
      readLook();
      tintDust();
      if (still) draw();
    });
    function onVisibility() {
      start();
    }
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      stopLook();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const current = PLANETS.find((p) => p.id === active);

  return (
    <div className={className}>
      <div className="pole-star">
        <canvas ref={ref} className="pole-star__canvas" aria-hidden="true" />
      </div>
      <p className="mt-2 text-center font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        tap a planet · re-skin the site
        {current ? (
          <>
            {" · "}
            <span className="text-accent">{current.label}</span>
          </>
        ) : null}
      </p>
      <div className="sr-only" role="group" aria-label="Style voice">
        {PLANETS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={active === p.id}
            onClick={() => selectVoice(p.id)}
          >
            {p.label} voice
          </button>
        ))}
      </div>
    </div>
  );
}
