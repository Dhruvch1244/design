"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Switch } from "@/components/dsgn/switch";
import { Label } from "@/components/dsgn/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/dsgn/tabs";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/dsgn/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/dsgn/tooltip";
import { Toaster } from "@/components/dsgn/toaster";
import { toast } from "@/components/dsgn/use-toast";
import { cn } from "@/lib/utils";

type Runner = "S" | "M" | "H";
interface Car {
  team: string;
  branch: string;
  colour: string;
  runner: Runner;
  sectors: [number, number, number];
  best: number;
  laps: number;
  out?: boolean;
}

const RUNNER: Record<Runner, { label: string; ring: string }> = {
  S: { label: "small runner, 2 vCPU", ring: "border-[#ff2a3c] text-[#ff2a3c]" },
  M: { label: "medium runner, 8 vCPU", ring: "border-[#ffd60a] text-[#ffd60a]" },
  H: { label: "large runner, 32 vCPU", ring: "border-white text-white" },
};

const START: Car[] = [
  { team: "payments", branch: "main", colour: "#ffd60a", runner: "H", sectors: [21.4, 64.8, 38.2], best: 122.9, laps: 41 },
  { team: "search", branch: "main", colour: "#3aa0ff", runner: "M", sectors: [19.8, 71.2, 36.4], best: 125.1, laps: 38 },
  { team: "mobile", branch: "release/8.2", colour: "#ff2a3c", runner: "H", sectors: [24.1, 69.5, 37.9], best: 129.4, laps: 22 },
  { team: "growth", branch: "main", colour: "#22d38c", runner: "M", sectors: [22.6, 75.3, 39.0], best: 134.2, laps: 35 },
  { team: "infra", branch: "tf/regions", colour: "#c084fc", runner: "S", sectors: [26.9, 78.8, 41.6], best: 144.0, laps: 12 },
  { team: "docs", branch: "main", colour: "#f97316", runner: "S", sectors: [18.2, 31.0, 22.4], best: 71.6, laps: 60, out: true },
];

const SECTOR_NAMES = ["Lint", "Test", "Build"] as const;

const CONTROL = [
  { t: "14:02", msg: "Flaky test quarantined in search: ranking.spec › ties keep order", kind: "yellow" },
  { t: "13:47", msg: "docs retired from the board: pipeline moved to the static runner pool", kind: "info" },
  { t: "13:31", msg: "Fastest lap: payments, 2:02.9 on a large runner", kind: "purple" },
  { t: "13:12", msg: "mobile release/8.2 under investigation: signing step timed out", kind: "red" },
] as const;

function lap(c: Car) {
  return c.sectors.reduce((a, b) => a + b, 0);
}
function fmt(s: number) {
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(1).padStart(4, "0")}`;
}

export function SectorApp() {
  const [cars, setCars] = useState(START);
  const [live, setLive] = useState(true);
  const [flash, setFlash] = useState<string | null>(null);
  const [open, setOpen] = useState<Car | null>(null);

  // A new run lands every few seconds while the board is live. The step reads
  // the latest board from a ref so the toast fires once, outside the updater.
  const board = useRef(cars);
  useEffect(() => {
    board.current = cars;
  }, [cars]);
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => {
      const all = board.current;
      const running = all.filter((c) => !c.out);
      const pick = running[Math.floor(Math.random() * running.length)];
      const sectors = pick.sectors.map((s) => +(s * (0.94 + Math.random() * 0.1)).toFixed(1)) as Car["sectors"];
      const next: Car = { ...pick, sectors, laps: pick.laps + 1 };
      const time = lap(next);
      if (time < pick.best) {
        next.best = +time.toFixed(1);
        setFlash(pick.team);
        toast({ title: `Personal best · ${pick.team}`, description: `${fmt(time)} on ${pick.branch}` });
      }
      setCars(all.map((c) => (c === pick ? next : c)));
    }, 3200);
    return () => clearInterval(t);
  }, [live]);

  const order = useMemo(
    () => [...cars].sort((a, b) => (a.out ? 1 : 0) - (b.out ? 1 : 0) || a.best - b.best),
    [cars],
  );
  const leader = order[0];
  const bestSector = [0, 1, 2].map((i) => Math.min(...cars.filter((c) => !c.out).map((c) => c.sectors[i])));

  return (
    <TooltipProvider delayDuration={150}>
      <div className="s-streaks" aria-hidden />
      <div className="s-check relative z-10" aria-hidden />
      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6">
        <header className="flex flex-wrap items-center gap-4">
          <span className="s-head text-3xl">
            Sector<span className="text-[#ffd60a]">/</span>
          </span>
          <span className="text-sm text-muted-foreground">Main build pool · Session 3</span>
          <div className="ml-auto flex items-center gap-2">
            <Switch id="s-live" checked={live} onCheckedChange={setLive} />
            <Label htmlFor="s-live" className="s-head text-lg">
              {live ? <span className="text-[#ff2a3c]">● Live</span> : "Paused"}
            </Label>
          </div>
        </header>

        <section className="mt-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <h1 className="s-head text-6xl sm:text-8xl">
            Every pipeline,
            <br />
            <span className="text-[#ffd60a]">on the clock.</span>
          </h1>
          <div className="flex gap-6 lg:text-right">
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Fastest lap</p>
              <p className="s-head text-4xl text-[#c084fc]">{fmt(leader.best)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">Runs today</p>
              <p className="s-head text-4xl">{cars.reduce((a, c) => a + c.laps, 0)}</p>
            </div>
          </div>
        </section>

        <Tabs defaultValue="tower" className="mt-10">
          <TabsList className="rounded-none">
            <TabsTrigger value="tower" className="s-head rounded-none text-lg">
              Tower
            </TabsTrigger>
            <TabsTrigger value="control" className="s-head rounded-none text-lg">
              Race control
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tower" className="mt-4">
            <div className="overflow-x-auto border border-border bg-[#0a0a0c]">
              <table className="w-full min-w-[40rem] text-left">
                <thead>
                  <tr className="border-b border-border text-xs uppercase tracking-[0.12em] text-muted-foreground">
                    <th className="px-3 py-2 font-medium">Pos</th>
                    <th className="px-3 py-2 font-medium">Pipeline</th>
                    <th className="px-3 py-2 font-medium">Runner</th>
                    {SECTOR_NAMES.map((s) => (
                      <th key={s} className="px-3 py-2 text-right font-medium">
                        {s}
                      </th>
                    ))}
                    <th className="px-3 py-2 text-right font-medium">Best</th>
                    <th className="px-3 py-2 text-right font-medium">Gap</th>
                  </tr>
                </thead>
                <tbody>
                  {order.map((c, i) => (
                    <tr
                      key={c.team + (flash === c.team ? c.laps : "")}
                      onClick={() => setOpen(c)}
                      className={cn(
                        "cursor-pointer border-b border-border/60 transition-colors hover:bg-white/[0.04]",
                        i === 0 && "shadow-[inset_4px_0_0_#ffd60a]",
                        flash === c.team && "s-flash",
                        c.out && "opacity-50",
                      )}
                    >
                      <td className="s-head px-3 py-2.5 text-2xl">{c.out ? "—" : i + 1}</td>
                      <td className="px-3 py-2.5">
                        <span className="flex items-center gap-2.5">
                          <span className="h-6 w-1" style={{ background: c.colour }} />
                          <span>
                            <span className="s-head block text-xl">{c.team}</span>
                            <span className="block font-mono text-xs text-muted-foreground">{c.branch}</span>
                          </span>
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span
                              className={cn(
                                "inline-grid h-7 w-7 place-items-center rounded-full border-[3px] text-xs font-bold",
                                RUNNER[c.runner].ring,
                              )}
                            >
                              {c.runner}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>{RUNNER[c.runner].label}</TooltipContent>
                        </Tooltip>
                      </td>
                      {c.sectors.map((s, si) => (
                        <td
                          key={si}
                          className={cn(
                            "px-3 py-2.5 text-right font-mono text-sm tabular-nums",
                            !c.out && s === bestSector[si] ? "text-[#c084fc]" : !c.out && s < bestSector[si] * 1.05 ? "text-[#22d38c]" : "text-[#ffd60a]",
                          )}
                        >
                          {s.toFixed(1)}
                        </td>
                      ))}
                      <td className="px-3 py-2.5 text-right font-mono text-sm tabular-nums">{fmt(c.best)}</td>
                      <td className="px-3 py-2.5 text-right font-mono text-sm tabular-nums text-muted-foreground">
                        {c.out ? "OUT" : i === 0 ? "Leader" : `+${(c.best - leader.best).toFixed(1)}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              <span className="text-[#c084fc]">Purple</span> fastest overall · <span className="text-[#22d38c]">green</span>{" "}
              within 5% · <span className="text-[#ffd60a]">yellow</span> slower. Click a row for its last run.
            </p>
          </TabsContent>

          <TabsContent value="control" className="mt-4">
            <ol className="grid gap-2">
              {CONTROL.map((m) => (
                <li
                  key={m.t}
                  className={cn(
                    "flex gap-4 border border-border bg-[#17181c] px-4 py-3",
                    m.kind === "yellow" && "shadow-[inset_4px_0_0_#ffd60a]",
                    m.kind === "red" && "shadow-[inset_4px_0_0_#ff2a3c]",
                    m.kind === "purple" && "shadow-[inset_4px_0_0_#c084fc]",
                    m.kind === "info" && "shadow-[inset_4px_0_0_#ffffff]",
                  )}
                >
                  <span className="font-mono text-sm text-muted-foreground">{m.t}</span>
                  <span className="text-sm">{m.msg}</span>
                </li>
              ))}
            </ol>
          </TabsContent>
        </Tabs>
      </div>

      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full rounded-none sm:max-w-md">
          {open && (
            <>
              <SheetHeader>
                <SheetTitle className="s-head text-4xl">{open.team}</SheetTitle>
                <SheetDescription className="font-mono">{open.branch}</SheetDescription>
              </SheetHeader>
              <div className="mt-6 grid gap-4">
                {open.sectors.map((s, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm">
                      <span className="s-head text-lg">
                        S{i + 1} · {SECTOR_NAMES[i]}
                      </span>
                      <span className="font-mono">{s.toFixed(1)}s</span>
                    </div>
                    <div className="mt-1 h-2 bg-muted">
                      <div className="h-full" style={{ width: `${(s / 80) * 100}%`, background: open.colour }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-8 flex gap-3">
                <button
                  className="s-btn bg-[#ffd60a] px-5 py-2.5 text-[#0f1012]"
                  onClick={() => {
                    toast({ title: "Re-run queued", description: `${open.team} goes out on the next free runner` });
                    setOpen(null);
                  }}
                >
                  <span className="s-head text-lg">Re-run</span>
                </button>
                <button className="s-btn border border-border px-5 py-2.5" onClick={() => setOpen(null)}>
                  <span className="s-head text-lg">Close</span>
                </button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <Toaster />
    </TooltipProvider>
  );
}
