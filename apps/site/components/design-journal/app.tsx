"use client";

import { useEffect, useRef, useState } from "react";
import { Textarea } from "@/components/dsgn/textarea";
import { Label } from "@/components/dsgn/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/dsgn/toggle-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/dsgn/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/dsgn/dialog";
import { Button } from "@/components/dsgn/button";
import { Toaster } from "@/components/dsgn/toaster";
import { toast } from "@/components/dsgn/use-toast";
import { cn } from "@/lib/utils";

const MOODS = [
  { id: "calm", label: "Calm", icon: "☾" },
  { id: "tired", label: "Tired", icon: "◌" },
  { id: "happy", label: "Happy", icon: "✿" },
  { id: "restless", label: "Restless", icon: "≋" },
];

interface Entry {
  date: string;
  time: string;
  mood: string;
  text: string;
  tilt: string;
  hue: string;
}

const ENTRIES: Entry[] = [
  { date: "Wed 16", time: "23:12", mood: "calm", text: "Rain on the skylight. Finished the second book of the series. Tea went cold.", tilt: "-4deg", hue: "#a8f0d1" },
  { date: "Tue 15", time: "00:41", mood: "restless", text: "Too much coffee after six. Wrote three ideas for the garden instead of sleeping.", tilt: "3deg", hue: "#f2a7c3" },
  { date: "Mon 14", time: "22:30", mood: "happy", text: "Called Gran. She remembered the song from the bus trip in 2009.", tilt: "-2deg", hue: "#ffd84f" },
];

const SLEEP = [
  { d: "Thu", h: 6.5 },
  { d: "Fri", h: 7.2 },
  { d: "Sat", h: 8.6 },
  { d: "Sun", h: 8.1 },
  { d: "Mon", h: 7.4 },
  { d: "Tue", h: 5.3 },
  { d: "Wed", h: 7.9 },
];

/** The world's cat: blinks, and its eyes follow the pointer. */
function Cat() {
  const ref = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const len = Math.hypot(dx, dy) || 1;
      setLook({ x: (dx / len) * 2.2, y: (dy / len) * 1.6 });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return (
    <svg ref={ref} viewBox="0 0 120 90" className="h-24 w-32 lg:h-36 lg:w-48" aria-label="A sleepy cat on the windowsill" role="img">
      <path d="M18 88c0-30 16-52 42-52s42 22 42 52z" fill="#1a1436" />
      <path d="M30 46 34 22l16 16M90 46 86 22 70 38" fill="#1a1436" />
      <g className="l-blink">
        <ellipse cx={46 + look.x} cy={58 + look.y} rx="5" ry="6" fill="#ffd84f" />
        <ellipse cx={74 + look.x} cy={58 + look.y} rx="5" ry="6" fill="#ffd84f" />
        <ellipse cx={46 + look.x * 1.3} cy={58 + look.y * 1.3} rx="1.6" ry="4" fill="#1a1436" />
        <ellipse cx={74 + look.x * 1.3} cy={58 + look.y * 1.3} rx="1.6" ry="4" fill="#1a1436" />
      </g>
      <path d="M56 68l4 3 4-3" stroke="#f2a7c3" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function LullApp() {
  const [entries, setEntries] = useState(ENTRIES);
  const [mood, setMood] = useState("calm");
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const avg = SLEEP.reduce((a, s) => a + s.h, 0) / SLEEP.length;

  // The moon sinks a little as you scroll down the night.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        document.querySelector<HTMLElement>("[data-showcase='lull']")?.style.setProperty("--moon", String(window.scrollY * 0.15));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function save() {
    if (!text.trim()) return;
    const now = new Date();
    setEntries((all) => [
      {
        date: "Tonight",
        time: `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`,
        mood,
        text: text.trim(),
        tilt: "2deg",
        hue: "#a8f0d1",
      },
      ...all,
    ]);
    setText("");
    setOpen(false);
    toast({ title: "Tucked in.", description: "Tonight's page is saved. Sleep well." });
  }

  return (
    <>
      <div className="l-stars" aria-hidden />
      <div className="l-moon" aria-hidden />
      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6">
        <header className="flex items-center gap-3">
          <span className="l-head text-2xl">
            lull<span className="text-[#ffd84f]">.</span>
          </span>
          <span className="text-sm text-[#b8aee0]">a page before sleep</span>
        </header>

        <section className="mt-16 grid gap-8 sm:mt-20 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div className="min-w-0">
            <p className="l-head text-lg text-[#ffd84f]">23:41 · Thursday</p>
            <h1 className="l-head mt-3 text-5xl sm:text-6xl">
              Put the day down
              <br />
              <span className="bg-gradient-to-r from-[#ffd84f] via-[#f2a7c3] to-[#c9b5ff] bg-clip-text text-transparent">
                before you close your eyes.
              </span>
            </h1>
            <p className="mt-5 max-w-md leading-relaxed text-[#e4dcfb]">
              Three lines a night, one mood, and your sleep on a gentle chart. No streaks to break, no notifications
              after nine.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                  <Button variant="accent" size="lg" className="rounded-full">
                    Write tonight&apos;s page
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-[28px] sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle className="l-head text-2xl">How was today?</DialogTitle>
                    <DialogDescription>A few lines is plenty. Nobody else reads this.</DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label>Mood</Label>
                      <ToggleGroup type="single" value={mood} onValueChange={(v) => v && setMood(v)} className="flex flex-wrap justify-start gap-2">
                        {MOODS.map((m) => (
                          <ToggleGroupItem
                            key={m.id}
                            value={m.id}
                            className="rounded-full border border-border px-3 data-[state=on]:border-[#a8f0d1] data-[state=on]:bg-[#a8f0d1]/15 data-[state=on]:text-[#a8f0d1]"
                          >
                            <span aria-hidden>{m.icon}</span> {m.label}
                          </ToggleGroupItem>
                        ))}
                      </ToggleGroup>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="l-text">Tonight</Label>
                      <Textarea
                        id="l-text"
                        rows={4}
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="The best part of today was…"
                        className="rounded-2xl"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="accent" className="rounded-full" onClick={save} disabled={!text.trim()}>
                      Save and sleep
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <span className="text-sm text-[#b8aee0]">Lights out in 19 min</span>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <Cat />
          </div>
        </section>

        <Tabs defaultValue="pages" className="mt-14">
          <TabsList className="bg-[#2c2459]/80">
            <TabsTrigger value="pages">Pages</TabsTrigger>
            <TabsTrigger value="sleep">Sleep</TabsTrigger>
          </TabsList>

          <TabsContent value="pages" className="mt-8">
            <ul className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map((e, i) => {
                const m = MOODS.find((x) => x.id === e.mood);
                return (
                  <li key={e.date + i} className="l-polaroid" style={{ ["--tilt" as string]: e.tilt }}>
                    <div
                      className="flex aspect-[4/3] items-end justify-between rounded-sm p-3"
                      style={{ background: `linear-gradient(160deg, #2e2660, ${e.hue}55)` }}
                    >
                      <span className="text-4xl" style={{ color: e.hue }} aria-hidden>
                        {m?.icon}
                      </span>
                      <span className="l-head text-sm text-[#ffd84f]">{e.time}</span>
                    </div>
                    <p className="l-head mt-3 text-lg">
                      {e.date} · <span className="text-[#6a4f8f]">{m?.label}</span>
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-[#4b4380]">{e.text}</p>
                  </li>
                );
              })}
            </ul>
          </TabsContent>

          <TabsContent value="sleep" className="mt-8">
            <div className="l-glass p-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-[#b8aee0]">Last 7 nights</p>
                  <p className="l-head text-4xl">
                    {avg.toFixed(1)} <span className="text-xl text-[#b8aee0]">hours on average</span>
                  </p>
                </div>
                <p className="max-w-xs text-sm text-[#e4dcfb]">Tuesday was short. Thursdays have been your best nights.</p>
              </div>
              <div className="mt-8 flex h-48 items-end gap-3" role="img" aria-label={`Hours slept per night, averaging ${avg.toFixed(1)}`}>
                {SLEEP.map((s) => (
                  <div key={s.d} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-xs text-[#b8aee0]">{s.h}</span>
                    <div
                      className={cn("w-full rounded-full", s.h < 6 ? "bg-[#f2a7c3]" : "bg-[#a8f0d1]")}
                      style={{ height: `${(s.h / 9) * 140}px`, opacity: s.h < 6 ? 1 : 0.85 }}
                    />
                    <span className="l-head text-sm">{s.d}</span>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      <Toaster />
    </>
  );
}
