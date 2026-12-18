"use client";

import { useState } from "react";
import { Checkbox } from "@/components/dsgn/checkbox";
import { Progress } from "@/components/dsgn/progress";
import { Input } from "@/components/dsgn/input";
import { Label } from "@/components/dsgn/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/dsgn/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/dsgn/dialog";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/dsgn/hover-card";
import { Toaster } from "@/components/dsgn/toaster";
import { toast } from "@/components/dsgn/use-toast";
import { cn } from "@/lib/utils";

type Level = "easy" | "normal" | "hard";
interface Quest {
  id: number;
  name: string;
  level: Level;
  done: boolean;
}

const XP: Record<Level, number> = { easy: 20, normal: 50, hard: 120 };
const LEVEL_COLOUR: Record<Level, string> = {
  easy: "text-[#7af7ff]",
  normal: "text-[#ffe14f]",
  hard: "text-[#ff4fd8]",
};

const START: Quest[] = [
  { id: 1, name: "Drink 2L of water", level: "easy", done: true },
  { id: 2, name: "30 minutes of reading", level: "normal", done: false },
  { id: 3, name: "Run 5 km", level: "hard", done: false },
  { id: 4, name: "No phone after 23:00", level: "normal", done: false },
  { id: 5, name: "Stretch for 10 minutes", level: "easy", done: true },
];

const SCORES = [
  { rank: 1, tag: "NIA", streak: 212, xp: 48210 },
  { rank: 2, tag: "YOU", streak: 64, xp: 31870 },
  { rank: 3, tag: "OBI", streak: 58, xp: 29440 },
  { rank: 4, tag: "REX", streak: 41, xp: 22015 },
  { rank: 5, tag: "LUZ", streak: 33, xp: 19960 },
];

const BADGES = [
  { icon: "★", name: "First blood", how: "Finish your first quest", got: true },
  { icon: "♥", name: "Hydrated", how: "Water quest 30 days in a row", got: true },
  { icon: "⚡", name: "Combo x7", how: "Clear every quest 7 days running", got: true },
  { icon: "♛", name: "Night owl no more", how: "No phone after 23:00 for 21 days", got: false },
  { icon: "☄", name: "Ultra", how: "Clear a hard quest 50 times", got: false },
  { icon: "∞", name: "Year one", how: "A 365-day streak", got: false },
];

function NewQuest({ onAdd }: { onAdd: (name: string, level: Level) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [level, setLevel] = useState<Level>("normal");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="a-btn bg-[#7af7ff] px-4 py-3 text-[10px] text-[#170a35]">+ NEW QUEST</button>
      </DialogTrigger>
      <DialogContent className="border-[3px] border-[#ff4fd8] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="a-pixel text-sm">NEW QUEST</DialogTitle>
          <DialogDescription>Harder quests are worth more XP and break your combo if you skip them.</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            onAdd(name.trim(), level);
            setName("");
            setOpen(false);
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="a-name">Quest</Label>
            <Input id="a-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Practise guitar for 20 minutes" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="a-level">Difficulty</Label>
            <Select value={level} onValueChange={(v) => setLevel(v as Level)}>
              <SelectTrigger id="a-level">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(XP) as Level[]).map((l) => (
                  <SelectItem key={l} value={l}>
                    {l} · {XP[l]} XP
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <button type="submit" className="a-btn bg-[#ffe14f] px-4 py-3 text-[10px] text-[#170a35]">
              ADD
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function StreakcadeApp() {
  const [quests, setQuests] = useState(START);
  const [xp, setXp] = useState(31870);
  const level = Math.floor(xp / 2500) + 1;
  const into = xp % 2500;
  const cleared = quests.filter((q) => q.done).length;

  function toggle(q: Quest) {
    setQuests((all) => all.map((x) => (x.id === q.id ? { ...x, done: !x.done } : x)));
    const delta = q.done ? -XP[q.level] : XP[q.level];
    setXp((v) => v + delta);
    if (!q.done) toast({ title: `+${XP[q.level]} XP`, description: q.name });
  }

  return (
    <>
      <div className="a-sky" aria-hidden />
      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6">
        <header className="flex items-center justify-between gap-4">
          <span className="a-pixel text-xs text-[#ffe14f] sm:text-sm">STREAKCADE</span>
          <span className="a-num text-2xl text-[#7af7ff]">CREDIT 03</span>
        </header>

        <section className="mt-14 text-center">
          <h1 className="a-pixel text-2xl leading-[1.6] [text-shadow:3px_3px_0_#ff4fd8] sm:text-4xl">
            EVERY DAY
            <br />
            <span className="text-[#ffe14f]">IS A LEVEL</span>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-sm text-[#e3d3ff]">
            Habits are quests, days are levels, and a missed day ends the run. Clear today&apos;s board to keep your
            combo alive.
          </p>
          <p className="a-pixel a-blink mt-8 text-[10px] text-[#7af7ff]">PRESS START</p>
        </section>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <section className="a-cart min-w-0 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="a-pixel text-xs text-[#ffe14f]">TODAY · DAY 64</h2>
              <NewQuest
                onAdd={(name, lvl) => {
                  setQuests((all) => [...all, { id: Date.now(), name, level: lvl, done: false }]);
                  toast({ title: "QUEST ADDED", description: `${name} · ${XP[lvl]} XP` });
                }}
              />
            </div>
            <div className="a-screen mt-4 p-4">
              <div className="flex items-end justify-between">
                <span className="a-pixel text-[10px] text-[#e3d3ff]">LV {level}</span>
                <span className="a-num text-xl text-[#ffe14f]">
                  {into} / 2500 XP
                </span>
              </div>
              <Progress
                value={(into / 2500) * 100}
                className="mt-2 h-4 rounded-none border-2 border-[#4a2c8a] bg-[#170a35] [&>div]:bg-[#ffe14f]"
                aria-label="XP to next level"
              />
              <ul className="mt-5 grid gap-2">
                {quests.map((q) => (
                  <li key={q.id}>
                    <label
                      className={cn(
                        "flex cursor-pointer items-center gap-3 border-2 border-[#4a2c8a] px-3 py-2.5 transition-colors hover:border-[#7af7ff]",
                        q.done && "bg-[#ffe14f]/10",
                      )}
                    >
                      <Checkbox checked={q.done} onCheckedChange={() => toggle(q)} aria-label={q.name} />
                      <span className={cn("min-w-0 flex-1 text-sm", q.done && "text-[#b49ee6] line-through")}>{q.name}</span>
                      <span className={cn("a-num shrink-0 text-lg", LEVEL_COLOUR[q.level])}>+{XP[q.level]}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <p className="a-pixel mt-4 text-[9px] text-[#b49ee6]">
                {cleared}/{quests.length} CLEARED {cleared === quests.length ? "· PERFECT!" : ""}
              </p>
            </div>
          </section>

          <div className="grid min-w-0 content-start gap-6">
            <section className="a-cart p-4 sm:p-5">
              <h2 className="a-pixel text-xs text-[#ffe14f]">HIGH SCORES</h2>
              <div className="a-screen mt-4 p-3">
                <table className="w-full text-left">
                  <thead>
                    <tr className="a-pixel text-[8px] text-[#7af7ff]">
                      <th className="py-1 font-normal">RNK</th>
                      <th className="py-1 font-normal">TAG</th>
                      <th className="py-1 text-right font-normal">STREAK</th>
                      <th className="py-1 text-right font-normal">XP</th>
                    </tr>
                  </thead>
                  <tbody className="a-num text-xl">
                    {SCORES.map((s) => (
                      <tr key={s.tag} className={s.tag === "YOU" ? "text-[#ffe14f]" : ""}>
                        <td className="py-0.5">{s.rank}</td>
                        <td className="py-0.5">{s.tag}</td>
                        <td className="py-0.5 text-right">{s.streak}d</td>
                        <td className="py-0.5 text-right">{s.xp.toLocaleString("en-US")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="a-cart p-4 sm:p-5">
              <h2 className="a-pixel text-xs text-[#ffe14f]">BADGES 3/6</h2>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {BADGES.map((b) => (
                  <HoverCard key={b.name} openDelay={100}>
                    <HoverCardTrigger asChild>
                      <button
                        className={cn(
                          "flex aspect-square items-center justify-center border-[3px] text-3xl",
                          b.got
                            ? "border-[#ffe14f] bg-[#ffe14f]/10 text-[#ffe14f]"
                            : "border-dashed border-[#4a2c8a] text-[#4a2c8a]",
                        )}
                        aria-label={`${b.name}${b.got ? "" : " (locked)"}`}
                      >
                        {b.got ? b.icon : "?"}
                      </button>
                    </HoverCardTrigger>
                    <HoverCardContent className="w-56 border-[3px] border-[#ff4fd8]">
                      <p className="a-pixel text-[10px] text-[#ffe14f]">{b.got ? b.name.toUpperCase() : "LOCKED"}</p>
                      <p className="mt-2 text-sm text-[#e3d3ff]">{b.how}</p>
                    </HoverCardContent>
                  </HoverCard>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
      <Toaster />
    </>
  );
}
