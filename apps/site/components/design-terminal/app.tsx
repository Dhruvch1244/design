"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/dsgn/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/dsgn/dialog";
import { Switch } from "@/components/dsgn/switch";
import { Label } from "@/components/dsgn/label";
import { Toaster } from "@/components/dsgn/toaster";
import { toast } from "@/components/dsgn/use-toast";
import { cn } from "@/lib/utils";

interface Host {
  name: string;
  role: string;
  up: string;
  cpu: number;
  mem: number;
  temp: number;
  state: "ok" | "warn" | "down";
}

const HOSTS: Host[] = [
  { name: "warren", role: "nas", up: "41d 03h", cpu: 12, mem: 58, temp: 44, state: "ok" },
  { name: "kit", role: "media", up: "9d 17h", cpu: 71, mem: 64, temp: 66, state: "warn" },
  { name: "sett", role: "dns + vpn", up: "88d 02h", cpu: 4, mem: 21, temp: 39, state: "ok" },
  { name: "holt", role: "builds", up: "2h 11m", cpu: 93, mem: 81, temp: 74, state: "warn" },
  { name: "drey", role: "backup", up: "—", cpu: 0, mem: 0, temp: 0, state: "down" },
];

const PROCS = [
  { pid: 2211, user: "media", cmd: "transcode --hevc film_0412.mkv", cpu: 64.2, mem: 12.1 },
  { pid: 1840, user: "root", cmd: "zfs scrub tank", cpu: 18.4, mem: 3.2 },
  { pid: 977, user: "dns", cmd: "resolver -c /etc/resolver.toml", cpu: 1.1, mem: 0.6 },
  { pid: 3302, user: "ci", cmd: "cargo build --release -j 6", cpu: 88.0, mem: 22.7 },
  { pid: 412, user: "root", cmd: "sshd: listener", cpu: 0.0, mem: 0.1 },
  { pid: 5120, user: "backup", cmd: "snap send tank/photos@daily", cpu: 7.3, mem: 1.8 },
];

const BOOT = [
  "burrow 2.3.1 — 5 hosts on the lan, 1 unreachable",
  "last login: thu dec 17 23:14 from 10.0.0.12",
  "type `help` for commands",
];

const HELP = [
  "hosts            list every machine and its state",
  "top [host]       busiest processes (default: kit)",
  "uptime           how long each host has been up",
  "wake <host>      send wake-on-lan to a sleeping host",
  "clear            clear the screen",
];

function bar(pct: number, width = 16) {
  const n = Math.round((pct / 100) * width);
  return "█".repeat(n) + "░".repeat(width - n);
}

function stateColour(s: Host["state"]) {
  return s === "ok" ? "text-[#3ddc84]" : s === "warn" ? "text-[#e0b341]" : "text-[#ff6b5b]";
}

export function BurrowApp() {
  const [lines, setLines] = useState<string[]>(BOOT);
  const [cmd, setCmd] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [selected, setSelected] = useState("kit");
  const [alerts, setAlerts] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const host = useMemo(() => HOSTS.find((h) => h.name === selected) ?? HOSTS[0], [selected]);

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [lines]);

  function run(raw: string) {
    const [name, arg] = raw.trim().split(/\s+/);
    const out: string[] = [`$ ${raw}`];
    switch (name) {
      case "":
        break;
      case "help":
        out.push(...HELP);
        break;
      case "hosts":
        out.push(...HOSTS.map((h) => `${h.name.padEnd(8)} ${h.role.padEnd(10)} ${h.state}`));
        break;
      case "uptime":
        out.push(...HOSTS.map((h) => `${h.name.padEnd(8)} ${h.up}`));
        break;
      case "top": {
        const target = HOSTS.find((h) => h.name === (arg ?? "kit"));
        if (!target) out.push(`top: no host named ${arg}`);
        else {
          setSelected(target.name);
          out.push(`${target.name}: cpu ${bar(target.cpu, 10)} ${target.cpu}%`);
        }
        break;
      }
      case "wake":
        if (!arg) out.push("wake: which host?");
        else {
          out.push(`magic packet sent to ${arg}`);
          toast({ title: `wake ${arg}`, description: "packet sent; give it about 40s" });
        }
        break;
      case "clear":
        setLines([]);
        return;
      default:
        out.push(`${name}: command not found. try \`help\``);
    }
    setLines((l) => [...l, ...out]);
  }

  return (
    <TooltipProvider delayDuration={150}>
      <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-3 py-4 sm:px-6 sm:py-8">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border border-border px-3 py-2 text-xs">
          <h1 className="b-glow text-xs font-bold text-[#3ddc84]">burrow@sett</h1>
          <span className="text-muted-foreground">~/lan</span>
          <span className="ml-auto text-[#e0b341]">23:41:07</span>
          <Dialog>
            <DialogTrigger className="border border-border px-2 py-0.5 hover:border-[#3ddc84] hover:text-[#3ddc84]">
              settings
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>burrow.toml</DialogTitle>
                <DialogDescription>Written to /etc/burrow on save.</DialogDescription>
              </DialogHeader>
              <div className="flex items-center justify-between gap-4 border border-border p-3">
                <Label htmlFor="b-alerts">alert on temp &gt; 70°C</Label>
                <Switch id="b-alerts" checked={alerts} onCheckedChange={setAlerts} />
              </div>
            </DialogContent>
          </Dialog>
        </header>

        <div className="mt-3 grid flex-1 gap-3 lg:grid-cols-[17rem_1fr]">
          <aside className="border border-border">
            <p className="border-b border-border px-3 py-2 text-xs text-muted-foreground">
              hosts <span className="text-[#e0b341]">[{HOSTS.length}]</span>
            </p>
            <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1">
              {HOSTS.map((h) => (
                <li key={h.name}>
                  <button
                    onClick={() => setSelected(h.name)}
                    className={cn(
                      "flex w-full items-center gap-2 px-3 py-2 text-left text-sm",
                      selected === h.name ? "bg-[#3ddc84] text-[#050906]" : "hover:bg-muted",
                    )}
                  >
                    <span className={cn(selected === h.name ? "" : stateColour(h.state))}>
                      {h.state === "down" ? "×" : "●"}
                    </span>
                    <span className="font-bold">{h.name}</span>
                    <span className={cn("ml-auto text-xs", selected === h.name ? "" : "text-muted-foreground")}>{h.role}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <section className="flex min-w-0 flex-col gap-3">
            <div className="grid gap-3 border border-border p-3 text-sm sm:grid-cols-3">
              {[
                ["cpu", host.cpu],
                ["mem", host.mem],
                ["temp", host.temp],
              ].map(([k, v]) => (
                <Tooltip key={k as string}>
                  <TooltipTrigger asChild>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">
                        {host.name}.{k}
                      </p>
                      <p className={cn("truncate", (v as number) > 70 ? "text-[#e0b341]" : "b-glow text-[#3ddc84]")}>
                        {bar(v as number)} {v}
                        {k === "temp" ? "°" : "%"}
                      </p>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>{k === "temp" ? "package temperature" : `5-second average ${k}`}</TooltipContent>
                </Tooltip>
              ))}
            </div>

            <div className="overflow-x-auto border border-border">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead className="text-xs text-muted-foreground">
                  <tr className="border-b border-border">
                    <th className="px-3 py-2 font-normal">PID</th>
                    <th className="px-3 py-2 font-normal">USER</th>
                    <th className="px-3 py-2 font-normal">%CPU</th>
                    <th className="px-3 py-2 font-normal">%MEM</th>
                    <th className="px-3 py-2 font-normal">COMMAND</th>
                  </tr>
                </thead>
                <tbody>
                  {[...PROCS].sort((a, b) => b.cpu - a.cpu).map((p) => (
                    <tr key={p.pid} className="hover:bg-muted">
                      <td className="px-3 py-1.5 text-[#e0b341]">{p.pid}</td>
                      <td className="px-3 py-1.5 text-muted-foreground">{p.user}</td>
                      <td className={cn("px-3 py-1.5", p.cpu > 50 && "text-[#e0b341]")}>{p.cpu.toFixed(1)}</td>
                      <td className="px-3 py-1.5">{p.mem.toFixed(1)}</td>
                      <td className="px-3 py-1.5">{p.cmd}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              className="flex min-h-[16rem] flex-1 cursor-text flex-col border border-border"
              onClick={() => input.current?.focus()}
            >
              <div ref={screen} className="max-h-[22rem] flex-1 overflow-y-auto px-3 pt-3 text-sm leading-relaxed">
                {lines.map((l, i) => (
                  <p
                    key={i}
                    className={cn(
                      "whitespace-pre-wrap break-words",
                      l.startsWith("$") ? "b-glow text-[#3ddc84]" : l.includes("not found") ? "text-[#ff6b5b]" : "text-muted-foreground",
                    )}
                  >
                    {l}
                  </p>
                ))}
              </div>
              <form
                className="flex items-center gap-2 px-3 py-3 text-sm"
                onSubmit={(e) => {
                  e.preventDefault();
                  run(cmd);
                  if (cmd.trim()) setHistory((h) => [...h, cmd]);
                  setCmd("");
                }}
              >
                <label htmlFor="b-cmd" className="b-glow shrink-0 text-[#3ddc84]">
                  $
                </label>
                <input
                  id="b-cmd"
                  ref={input}
                  value={cmd}
                  onChange={(e) => setCmd(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowUp" && history.length) {
                      e.preventDefault();
                      setCmd(history[history.length - 1]);
                    }
                  }}
                  autoComplete="off"
                  spellCheck={false}
                  aria-label="Command"
                  className="min-w-0 max-w-[85%] bg-transparent caret-transparent outline-none"
                  style={{ width: `${Math.max(cmd.length, 1)}ch` }}
                />
                <span className="b-cursor" aria-hidden />
              </form>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {["help", "hosts", "top holt", "wake drey"].map((c) => (
                <button
                  key={c}
                  onClick={() => run(c)}
                  className="border border-border px-2 py-1 text-muted-foreground hover:border-[#3ddc84] hover:text-[#3ddc84]"
                >
                  {c}
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
      <Toaster />
    </TooltipProvider>
  );
}
