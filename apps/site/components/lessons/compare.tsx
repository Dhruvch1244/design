"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Before/after stage: the "after" layer sits on top and is clipped from the
 * left by the divider. Dragging works with mouse, touch and keyboard because
 * the control underneath is a real <input type="range"> stretched over the
 * stage (transparent), not a custom pointer handler — screen readers and
 * arrow keys get it for free. Only clip-path and transform change while
 * dragging, so nothing re-lays-out.
 */
export function Compare({
  before,
  after,
  className,
  start = 50,
  label = "Compare before and after",
}: {
  before: React.ReactNode;
  after: React.ReactNode;
  className?: string;
  start?: number;
  label?: string;
}) {
  const [pos, setPos] = useState(start);
  const id = useId();

  return (
    <div>
      <div
        className={cn(
          "compare relative isolate overflow-hidden rounded-2xl border border-border",
          className,
        )}
      >
        <div className="compare__layer">{before}</div>
        <div
          className="compare__layer absolute inset-0"
          style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
          aria-hidden="true"
        >
          {after}
        </div>

        <span className="compare__tag left-3">Before</span>
        <span className="compare__tag right-3 text-accent">After</span>

        <div
          className="compare__divider"
          style={{ transform: `translateX(${pos}%)` }}
          aria-hidden="true"
        >
          <span className="compare__line" />
          <span className="compare__knob">
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d="M9 6l-5 6 5 6M15 6l5 6-5 6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>

        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          className="compare__range"
        />
      </div>
      <p className="mt-2 font-mono text-[11px] text-muted-foreground">
        drag the divider ↔
      </p>
    </div>
  );
}
