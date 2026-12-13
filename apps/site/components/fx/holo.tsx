"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { isCoarsePointer, prefersReducedMotion } from "./env";

/**
 * A holographic wrapper: 3D pointer tilt with a moving glare and a rotating
 * neon edge (globals.css .holo). On touch screens there is nothing to
 * hover, so the card "lights up" while it crosses the middle of the screen
 * instead. Reduced motion keeps the static edge and drops tilt and glare.
 */
export function Holo({
  children,
  className,
  max = 8,
}: {
  children: React.ReactNode;
  className?: string;
  max?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    if (isCoarsePointer()) {
      const io = new IntersectionObserver(
        ([entry]) => {
          el.toggleAttribute("data-active", entry.isIntersecting);
        },
        { rootMargin: "-38% 0px -38% 0px" },
      );
      io.observe(el);
      return () => io.disconnect();
    }

    let frame = 0;
    function onMove(e: PointerEvent) {
      const rect = el!.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el!.style.setProperty("--rx", `${(0.5 - y) * max}deg`);
        el!.style.setProperty("--ry", `${(x - 0.5) * max}deg`);
        el!.style.setProperty("--gx", `${x * 100}%`);
        el!.style.setProperty("--gy", `${y * 100}%`);
      });
      el!.setAttribute("data-active", "");
    }
    function onLeave() {
      cancelAnimationFrame(frame);
      el!.style.setProperty("--rx", "0deg");
      el!.style.setProperty("--ry", "0deg");
      el!.removeAttribute("data-active");
    }
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [max]);

  return (
    <div ref={ref} className={cn("holo", className)}>
      {children}
      <span className="holo__glare" aria-hidden="true" />
    </div>
  );
}
