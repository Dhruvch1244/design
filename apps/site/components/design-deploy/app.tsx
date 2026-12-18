"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/dsgn/button";
import { Badge } from "@/components/dsgn/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/dsgn/tabs";
import { Progress } from "@/components/dsgn/progress";
import { Switch } from "@/components/dsgn/switch";
import { Label } from "@/components/dsgn/label";
import { Kbd } from "@/components/dsgn/kbd";
import { Input } from "@/components/dsgn/input";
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
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/dsgn/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/dsgn/tooltip";
import { Toaster } from "@/components/dsgn/toaster";
import { toast } from "@/components/dsgn/use-toast";
import { cn } from "@/lib/utils";

type Status = "live" | "building" | "failed" | "queued";
interface Deploy {
  id: string;
  service: string;
  branch: string;
  commit: string;
  message: string;
  author: string;
  status: Status;
  age: string;
  duration: string;
  regions: number;
}

const DEPLOYS: Deploy[] = [
  { id: "dpl_7hq2", service: "checkout-edge", branch: "main", commit: "a41c9e2", message: "Cache cart totals at the edge for 30s", author: "mira", status: "building", age: "now", duration: "0:48", regions: 9 },
  { id: "dpl_7hp8", service: "search-api", branch: "main", commit: "0f7b1d4", message: "Drop the legacy ranking fallback", author: "tomas", status: "live", age: "6m", duration: "1:12", regions: 14 },
  { id: "dpl_7hn1", service: "img-resizer", branch: "feat/avif", commit: "9e3a770", message: "Serve AVIF when the client accepts it", author: "ines", status: "failed", age: "21m", duration: "2:04", regions: 0 },
  { id: "dpl_7hm5", service: "auth-gateway", branch: "main", commit: "c2d18f0", message: "Rotate session keys every 12h", author: "kofi", status: "live", age: "48m", duration: "0:57", regions: 14 },
  { id: "dpl_7hk0", service: "docs-site", branch: "main", commit: "5b60aa1", message: "New quickstart for the CLI", author: "mira", status: "live", age: "2h", duration: "0:31", regions: 14 },
  { id: "dpl_7hj3", service: "search-api", branch: "perf/shards", commit: "e8c4f19", message: "Split the index into 6 shards", author: "tomas", status: "queued", age: "2h", duration: "—", regions: 0 },
  { id: "dpl_7hh9", service: "checkout-edge", branch: "main", commit: "77a0b3c", message: "Retry payment webhooks with jitter", author: "ines", status: "live", age: "5h", duration: "1:03", regions: 14 },
];

const REGIONS = [
  { code: "fra1", city: "Frankfurt", p50: 18, load: 62 },
  { code: "iad1", city: "Ashburn", p50: 22, load: 81 },
  { code: "sfo1", city: "San Francisco", p50: 25, load: 54 },
  { code: "gru1", city: "São Paulo", p50: 41, load: 38 },
  { code: "bom1", city: "Mumbai", p50: 29, load: 71 },
  { code: "hnd1", city: "Tokyo", p50: 24, load: 66 },
  { code: "syd1", city: "Sydney", p50: 33, load: 29 },
  { code: "cpt1", city: "Cape Town", p50: 47, load: 22 },
  { code: "sin1", city: "Singapore", p50: 21, load: 74 },
];

const TRAFFIC = [38, 42, 40, 51, 63, 58, 71, 84, 79, 92, 88, 76, 69, 74, 81, 95, 102, 97, 88, 73, 64, 57, 49, 44];

const LOG = [
  "▲ Cloning main@a41c9e2",
  "  Restored build cache (412 MB) in 3.1s",
  "  Installing 214 packages",
  "  Compiling checkout-edge (edge runtime)",
  "  ✓ Bundled 38 routes, 1.9 MB total",
  "  Uploading to 9 of 14 regions",
  "  fra1 ✓  iad1 ✓  sfo1 ✓  bom1 ✓  hnd1 …",
];

const STATUS: Record<Status, { label: string; dot: string; text: string }> = {
  live: { label: "Live", dot: "bg-accent", text: "text-accent" },
  building: { label: "Building", dot: "bg-[#f2b45e] dl-pulse", text: "text-[#f2b45e]" },
  failed: { label: "Failed", dot: "bg-destructive", text: "text-destructive" },
  queued: { label: "Queued", dot: "bg-muted-foreground", text: "text-muted-foreground" },
};

function Mark() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6 text-accent" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M3 16c4-8 14-8 18 0" strokeLinecap="round" />
      <path d="M6 16c3-4.5 9-4.5 12 0" strokeLinecap="round" opacity=".6" />
      <circle cx="12" cy="16" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function StatusPill({ status }: { status: Status }) {
  const s = STATUS[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", s.text)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="dl-glass min-w-0 p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="dl-display mt-2 text-4xl">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}

function NewDeployDialog() {
  const [open, setOpen] = useState(false);
  const [service, setService] = useState("checkout-edge");
  const [preview, setPreview] = useState(true);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="glow" size="sm">
          New deploy
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ship a build</DialogTitle>
          <DialogDescription>Builds once, then rolls out region by region. Failed regions roll back on their own.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="dl-service">Service</Label>
            <Select value={service} onValueChange={setService}>
              <SelectTrigger id="dl-service">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["checkout-edge", "search-api", "img-resizer", "auth-gateway", "docs-site"].map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="dl-ref">Branch or commit</Label>
            <Input id="dl-ref" defaultValue="main" className="font-mono" />
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-3">
            <div>
              <Label htmlFor="dl-preview">Preview first</Label>
              <p className="text-xs text-muted-foreground">Gets its own URL before any traffic moves.</p>
            </div>
            <Switch id="dl-preview" checked={preview} onCheckedChange={setPreview} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="accent"
            onClick={() => {
              setOpen(false);
              toast({
                title: `${service} is building`,
                description: preview ? "Preview URL in about a minute." : "Rolling out to 14 regions.",
              });
            }}
          >
            Deploy
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DriftlineApp() {
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Deploy | null>(null);
  const rows = useMemo(
    () =>
      DEPLOYS.filter(
        (d) =>
          (filter === "all" || d.status === filter) &&
          (d.service + d.message + d.branch).toLowerCase().includes(query.toLowerCase()),
      ),
    [filter, query],
  );
  const peak = Math.max(...TRAFFIC);
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <TooltipProvider delayDuration={200}>
      <div className="dl-sky" aria-hidden />
      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-5 sm:px-6">
        <header className="dl-glass sticky top-4 z-30 flex items-center gap-3 rounded-full px-4 py-2.5">
          <Mark />
          <span className="dl-display text-2xl">Driftline</span>
          <span className="hidden font-mono text-xs text-muted-foreground sm:inline">/ parallax-works</span>
          <div className="ml-auto flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="hidden items-center gap-1 sm:flex">
                  <Kbd>⌘</Kbd>
                  <Kbd>K</Kbd>
                </span>
              </TooltipTrigger>
              <TooltipContent>Search deploys</TooltipContent>
            </Tooltip>
            <NewDeployDialog />
          </div>
        </header>

        <section className="mt-12 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent dl-pulse" /> 14 regions · all healthy
            </p>
            <h1 className="dl-display mt-5 text-6xl sm:text-7xl">
              Ship it once.
              <br />
              <span className="text-accent">Land it everywhere.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Every push builds once and rolls out region by region, watching error rates as it goes. Anything that
              regresses rolls itself back before your users see it.
            </p>
          </div>
          <div className="dl-glass p-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Requests · last 24h</p>
              <span className="font-mono text-xs text-accent">+12.4%</span>
            </div>
            <div className="mt-4 flex h-28 items-end gap-1" role="img" aria-label="Requests per hour over the last 24 hours, peaking at 102 thousand">
              {TRAFFIC.map((v, i) => (
                <span
                  key={i}
                  className="dl-bar flex-1 rounded-t-sm bg-gradient-to-t from-accent/25 to-accent"
                  style={{ height: `${(v / peak) * 100}%`, animationDelay: `${i * 25}ms` }}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-muted-foreground">
              <span>00:00</span>
              <span>12:00</span>
              <span>now</span>
            </div>
          </div>
        </section>

        <section className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="Deploys today" value="38" sub="31 live · 1 rolled back" />
          <Stat label="Median build" value="0:58" sub="cache hit 91%" />
          <Stat label="Edge p50" value="24ms" sub="across 14 regions" />
          <Stat label="Error rate" value="0.04%" sub="budget 0.1%" />
        </section>

        <Tabs defaultValue="deploys" className="mt-10">
          <TabsList>
            <TabsTrigger value="deploys">Deploys</TabsTrigger>
            <TabsTrigger value="regions">Regions</TabsTrigger>
          </TabsList>

          <TabsContent value="deploys" className="mt-5">
            <div className="dl-glass overflow-hidden">
              <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
                <Input
                  ref={search}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter by service, branch or message"
                  className="h-9 max-w-xs"
                  aria-label="Filter deploys"
                />
                <div className="flex flex-wrap gap-1">
                  {(["all", "live", "building", "failed", "queued"] as const).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={cn(
                        "rounded-full px-3 py-1 text-xs capitalize transition-colors",
                        filter === f ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted",
                      )}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <ul>
                {rows.map((d) => (
                  <li key={d.id}>
                    <button
                      onClick={() => setOpen(d)}
                      className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-b border-border/60 px-4 py-3 text-left transition-colors hover:bg-white/[0.03] sm:grid-cols-[9rem_1fr_6rem_4rem]"
                    >
                      <span className="min-w-0 truncate font-mono text-sm">{d.service}</span>
                      <span className="order-3 col-span-2 min-w-0 truncate text-sm text-muted-foreground sm:order-none sm:col-span-1">
                        {d.message}
                        <span className="ml-2 font-mono text-xs text-muted-foreground/70">
                          {d.branch}@{d.commit}
                        </span>
                      </span>
                      <StatusPill status={d.status} />
                      <span className="hidden text-right font-mono text-xs text-muted-foreground sm:block">{d.age}</span>
                    </button>
                  </li>
                ))}
                {rows.length === 0 && <li className="p-8 text-center text-sm text-muted-foreground">No deploys match.</li>}
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="regions" className="mt-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {REGIONS.map((r) => (
                <div key={r.code} className="dl-glass p-4">
                  <div className="flex items-baseline justify-between">
                    <span className="dl-display text-2xl">{r.city}</span>
                    <span className="font-mono text-xs text-muted-foreground">{r.code}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span>p50 {r.p50}ms</span>
                    <span>load {r.load}%</span>
                  </div>
                  <Progress value={r.load} className="mt-2 h-1.5" aria-label={`${r.city} load`} />
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full sm:max-w-lg">
          {open && (
            <>
              <SheetHeader>
                <SheetTitle className="font-mono">{open.service}</SheetTitle>
                <SheetDescription>{open.message}</SheetDescription>
              </SheetHeader>
              <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Status</p>
                  <StatusPill status={open.status} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Build time</p>
                  <p className="font-mono">{open.duration}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Commit</p>
                  <p className="font-mono">
                    {open.branch}@{open.commit}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Author</p>
                  <p>{open.author}</p>
                </div>
              </div>
              <div className="mt-5">
                <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                  <span>Rollout</span>
                  <span>{open.regions}/14 regions</span>
                </div>
                <Progress value={(open.regions / 14) * 100} />
              </div>
              <pre className="mt-5 overflow-x-auto rounded-xl border border-border bg-black/40 p-4 font-mono text-xs leading-relaxed text-muted-foreground">
                {LOG.join("\n")}
              </pre>
              <div className="mt-5 flex flex-wrap gap-2">
                {open.status === "failed" ? (
                  <Button variant="accent" size="sm" onClick={() => toast({ title: "Retrying build", description: open.id })}>
                    Retry
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toast({ title: "Rollback queued", description: `${open.service} → previous build` })}
                  >
                    Roll back
                  </Button>
                )}
                <Badge variant="outline" className="font-mono">
                  {open.id}
                </Badge>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <Toaster />
    </TooltipProvider>
  );
}
