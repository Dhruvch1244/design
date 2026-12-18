"use client";

import { useEffect, useState } from "react";
import { Checkbox } from "@/components/dsgn/checkbox";
import { Slider } from "@/components/dsgn/slider";
import { Progress } from "@/components/dsgn/progress";
import { Input } from "@/components/dsgn/input";
import { Label } from "@/components/dsgn/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/dsgn/toggle-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/dsgn/dialog";
import { Toaster } from "@/components/dsgn/toaster";
import { toast } from "@/components/dsgn/use-toast";
import { cn } from "@/lib/utils";

interface Lift {
  name: string;
  sets: { reps: number; kg: number; done: boolean }[];
  note: string;
}

const DAYS = [
  { id: "mon", label: "Mon", focus: "Squat" },
  { id: "tue", label: "Tue", focus: "Rest" },
  { id: "wed", label: "Wed", focus: "Bench" },
  { id: "thu", label: "Thu", focus: "Rest" },
  { id: "fri", label: "Fri", focus: "Deadlift" },
  { id: "sat", label: "Sat", focus: "Carries" },
  { id: "sun", label: "Sun", focus: "Rest" },
];

const PLAN: Record<string, Lift[]> = {
  fri: [
    {
      name: "Deadlift",
      note: "Top set, then two back-offs at 90%",
      sets: [
        { reps: 5, kg: 140, done: true },
        { reps: 3, kg: 160, done: true },
        { reps: 1, kg: 182.5, done: false },
        { reps: 3, kg: 165, done: false },
      ],
    },
    {
      name: "Barbell row",
      note: "Pause on the chest",
      sets: [
        { reps: 8, kg: 80, done: false },
        { reps: 8, kg: 80, done: false },
        { reps: 8, kg: 80, done: false },
      ],
    },
    {
      name: "Back extension",
      note: "Slow on the way down",
      sets: [
        { reps: 12, kg: 20, done: false },
        { reps: 12, kg: 20, done: false },
      ],
    },
  ],
};

const PRS = [
  { lift: "Squat", kg: 162.5, when: "Nov 24", fresh: false },
  { lift: "Bench", kg: 112.5, when: "Dec 09", fresh: true },
  { lift: "Deadlift", kg: 180, when: "Oct 30", fresh: false },
  { lift: "Overhead", kg: 70, when: "Dec 03", fresh: true },
];

const PLATES = [
  { label: "20 kg", size: 150, left: "3vw", delay: "0s" },
  { label: "O(1)", size: 90, left: "88vw", delay: "-12s" },
  { label: "10 kg", size: 110, left: "92vw", delay: "-26s" },
  { label: "O(n)", size: 70, left: "6vw", delay: "-20s" },
];

function RestTimer() {
  const total = 150;
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  return (
    <div className="i-card p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#4a5068]">Rest</p>
      <p className="i-head mt-2 text-5xl tabular-nums">
        {mm}:{ss}
      </p>
      <Progress
        value={left ? (left / total) * 100 : 0}
        className="mt-3 h-3 border-2 border-[#2d3142] bg-[#efe6d6] [&>div]:bg-[#c4501f]"
        aria-label="Rest remaining"
      />
      <div className="mt-4 flex gap-2">
        <button className="i-pill bg-[#ffd166] px-4 py-2 text-sm font-semibold" onClick={() => setLeft(total)}>
          Start 2:30
        </button>
        <button className="i-pill bg-[#fffaf2] px-4 py-2 text-sm font-semibold" onClick={() => setLeft(0)}>
          Skip
        </button>
      </div>
    </div>
  );
}

function LogSet({ onLog }: { onLog: (kg: number, reps: number, rpe: number) => void }) {
  const [open, setOpen] = useState(false);
  const [kg, setKg] = useState("185");
  const [reps, setReps] = useState("1");
  const [rpe, setRpe] = useState([9]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="i-pill bg-[#c4501f] px-5 py-2.5 text-sm font-semibold text-[#fffaf2]">Log a single</button>
      </DialogTrigger>
      <DialogContent className="border-2 border-[#2d3142] shadow-[6px_6px_0_#2d3142] sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="i-head text-2xl">Log a single</DialogTitle>
          <DialogDescription>Anything over your best is saved as a PR.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="i-kg">Kilos</Label>
            <Input id="i-kg" inputMode="decimal" value={kg} onChange={(e) => setKg(e.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="i-reps">Reps</Label>
            <Input id="i-reps" inputMode="numeric" value={reps} onChange={(e) => setReps(e.target.value)} />
          </div>
        </div>
        <div className="grid gap-3">
          <div className="flex justify-between text-sm">
            <Label>Effort (RPE)</Label>
            <span className="font-semibold">{rpe[0]}</span>
          </div>
          <Slider min={6} max={10} step={0.5} value={rpe} onValueChange={setRpe} aria-label="RPE" />
        </div>
        <DialogFooter>
          <button
            className="i-pill bg-[#2d3142] px-5 py-2.5 text-sm font-semibold text-[#fffaf2]"
            onClick={() => {
              onLog(Number(kg), Number(reps), rpe[0]);
              setOpen(false);
            }}
          >
            Save set
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function PlatewiseApp() {
  const [day, setDay] = useState("fri");
  const [plan, setPlan] = useState(PLAN);
  const lifts = plan[day] ?? [];
  const focus = DAYS.find((d) => d.id === day)?.focus ?? "";
  const done = lifts.flatMap((l) => l.sets).filter((s) => s.done).length;
  const total = lifts.flatMap((l) => l.sets).length;

  function tick(li: number, si: number) {
    setPlan((p) => ({
      ...p,
      [day]: p[day].map((l, i) =>
        i !== li ? l : { ...l, sets: l.sets.map((s, j) => (j !== si ? s : { ...s, done: !s.done })) },
      ),
    }));
  }

  return (
    <>
      {PLATES.map((p) => (
        <span
          key={p.label}
          aria-hidden
          className="i-plate"
          style={{ width: p.size, height: p.size, left: p.left, bottom: "-20vh", animationDelay: p.delay }}
        >
          {p.label}
        </span>
      ))}
      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6">
        <header className="flex items-center justify-between gap-4">
          <span className="i-head text-xl">
            Plate<span className="text-[#c4501f]">wise</span>
          </span>
          <span className="rounded-full border-2 border-[#2d3142] bg-[#ffd166] px-3 py-1 text-xs font-semibold">
            Block 3 · Week 2
          </span>
        </header>

        <section className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div className="min-w-0">
            <h1 className="i-head text-5xl sm:text-7xl">
              Pull heavy.
              <br />
              <span className="text-[#c4501f] [text-shadow:4px_4px_0_#2d3142]">Rest hard.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-[#4a5068]">
              A twelve-week strength block, written out like a gym wall poster. Tick sets as you go; the rest timer and
              your records are always one glance away.
            </p>
          </div>
          <RestTimer />
        </section>

        <ToggleGroup
          type="single"
          value={day}
          onValueChange={(v) => v && setDay(v)}
          className="mt-10 grid w-full grid-cols-7 gap-1.5 sm:gap-2"
          aria-label="Day of the week"
        >
          {DAYS.map((d) => (
            <ToggleGroupItem
              key={d.id}
              value={d.id}
              className="h-auto flex-col gap-0.5 rounded-xl border-2 border-[#2d3142] bg-[#fffaf2] px-1 py-2 data-[state=on]:bg-[#2d3142] data-[state=on]:text-[#fffaf2]"
            >
              <span className="text-xs font-semibold">{d.label}</span>
              <span className="hidden text-[10px] opacity-75 sm:block">{d.focus}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <section className="min-w-0">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="i-head text-3xl">{focus} day</h2>
              {total > 0 && (
                <span className="text-sm font-semibold text-[#4a5068]">
                  {done}/{total} sets
                </span>
              )}
            </div>
            {lifts.length === 0 ? (
              <div className="i-card mt-4 p-8 text-center">
                <p className="i-head text-2xl">{focus === "Rest" ? "Rest day" : "Not written yet"}</p>
                <p className="mt-2 text-sm text-[#4a5068]">
                  {focus === "Rest" ? "Walk, eat, sleep. The plates will wait." : "Friday is the one filled in for this demo."}
                </p>
              </div>
            ) : (
              <div className="mt-4 grid gap-5">
                {lifts.map((l, li) => (
                  <article key={l.name} className="i-card i-lift p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="i-head text-2xl">{l.name}</h3>
                      <span className="text-xs text-[#4a5068]">{l.note}</span>
                    </div>
                    <ul className="mt-4 grid gap-2">
                      {l.sets.map((s, si) => (
                        <li key={si}>
                          <label
                            className={cn(
                              "flex cursor-pointer items-center gap-3 rounded-lg border-2 border-[#2d3142]/25 px-3 py-2",
                              s.done && "border-[#2d3142] bg-[#ffd166]/40",
                            )}
                          >
                            <Checkbox checked={s.done} onCheckedChange={() => tick(li, si)} aria-label={`Set ${si + 1}`} />
                            <span className="font-mono text-xs text-[#4a5068]">SET {si + 1}</span>
                            <span className="ml-auto font-semibold tabular-nums">
                              {s.reps} × {s.kg} kg
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            )}
          </section>

          <aside className="grid min-w-0 content-start gap-6">
            <section className="i-card p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="i-head text-2xl">Records</h2>
                <LogSet
                  onLog={(kg, reps, rpe) =>
                    toast({
                      title: kg > 180 ? "New deadlift PR" : "Set saved",
                      description: `${reps} × ${kg} kg at RPE ${rpe}`,
                    })
                  }
                />
              </div>
              <ul className="mt-4 divide-y-2 divide-[#2d3142]/15">
                {PRS.map((p) => (
                  <li key={p.lift} className="flex items-center gap-3 py-3">
                    <span className="font-semibold">{p.lift}</span>
                    {p.fresh && (
                      <span className="rounded-full bg-[#c4501f] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#fffaf2]">
                        New
                      </span>
                    )}
                    <span className="ml-auto text-right">
                      <span className="i-head text-xl tabular-nums">{p.kg}</span>
                      <span className="ml-1 text-xs text-[#4a5068]">kg · {p.when}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="i-card p-5 text-[#fffaf2]" style={{ background: "#2d3142" }}>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#ffd166]">Coach&apos;s note</p>
              <p className="mt-2 text-sm leading-relaxed">
                If the 182.5 single moves fast, stop there. A grinder today costs you Monday&apos;s squats.
              </p>
            </section>
          </aside>
        </div>
      </div>
      <Toaster />
    </>
  );
}
