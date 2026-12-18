"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Fades/slides a section in as it enters the viewport, once.
 *
 * Content in the first screen animates in from CSS alone on first paint;
 * gating it on hydration hid every hero until the page's JavaScript had run
 * (most of a second on a throttled phone). Only sections that start below
 * the fold are held back by the observer.
 * IntersectionObserver-driven (not a scroll listener — see globals.css'
 * .reveal comment) so it costs one callback per element, not one per
 * scroll frame. `delay` staggers a group of siblings without needing a
 * parent orchestrator.
 *
 * Deliberately does NOT use React state to drive the "revealed" class —
 * confirmed by direct testing (not hypothetical) that routing this through
 * setState is itself a reliability problem: on a page mounting ~20 of these
 * at once (a component gallery, say), the observer/timeout callbacks'
 * setState calls could get scheduled at low priority and never actually
 * commit — content stayed invisible indefinitely on a fresh load, and only
 * "unstuck" after an unrelated click forced React to flush a render. A
 * single user interaction shouldn't be required to make a page's own
 * content appear. Toggling the class directly on the DOM node via the ref
 * removes React's scheduler from this path entirely: visibility here is a
 * pure visual concern with no other component depending on it, so there's
 * nothing lost by not modeling it as state.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // The entrance itself is a CSS animation that starts on first paint, so
    // content in the first screen never waits for JavaScript. Here we only
    // hold back what starts below the fold: hide it now (it is off-screen,
    // so nobody sees it go), and replay the animation when it scrolls in.
    let armed = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!armed) {
        armed = true;
        if (entry.isIntersecting) {
          observer.disconnect();
          return;
        }
        node.classList.add("reveal-wait");
        return;
      }
      if (entry.isIntersecting) {
        node.classList.remove("reveal-wait");
        observer.disconnect();
      }
    });
    observer.observe(node);

    // Safety net, kept from the original version: nothing stays hidden past
    // 1.2s even if the observer misses (Chrome suspends observers in a
    // background tab, confirmed by hand). e2e/smoke.spec.ts checks it.
    const fallback = setTimeout(() => {
      node.classList.remove("reveal-wait");
      observer.disconnect();
    }, 1200);
    return () => {
      observer.disconnect();
      clearTimeout(fallback);
    };
  }, []);

  return (
    <div
      ref={ref}
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
      className={cn("reveal", className)}
    >
      {children}
    </div>
  );
}
