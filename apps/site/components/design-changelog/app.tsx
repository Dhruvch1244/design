"use client";

import { useMemo, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/dsgn/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/dsgn/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/dsgn/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/dsgn/table";
import { Input } from "@/components/dsgn/input";
import { Toaster } from "@/components/dsgn/toaster";
import { toast } from "@/components/dsgn/use-toast";
import { cn } from "@/lib/utils";

type Kind = "added" | "changed" | "fixed" | "removed";
interface Release {
  version: string;
  date: string;
  title: string;
  notes: { kind: Kind; text: string }[];
}

const RELEASES: Release[] = [
  {
    version: "4.0.0",
    date: "2026-12-02",
    title: "One binary. No daemon.",
    notes: [
      { kind: "removed", text: "gritd. The watcher now runs inside the CLI and exits with it." },
      { kind: "changed", text: "Config moves from .gritrc to grit.toml. `grit migrate` converts it." },
      { kind: "added", text: "`grit diff --since <tag>` prints only files that changed after a tag." },
      { kind: "fixed", text: "Ctrl-C during a sync no longer leaves a half-written lock file." },
    ],
  },
  {
    version: "3.9.2",
    date: "2026-10-19",
    title: "Faster cold starts",
    notes: [
      { kind: "changed", text: "Startup reads the index lazily: 410ms → 38ms on a 90k-file repo." },
      { kind: "fixed", text: "Paths with a trailing space were skipped on Windows." },
    ],
  },
  {
    version: "3.9.0",
    date: "2026-09-04",
    title: "Hooks",
    notes: [
      { kind: "added", text: "`pre-sync` and `post-sync` hooks, plain shell, run from the repo root." },
      { kind: "added", text: "`--dry-run` on every command that writes." },
      { kind: "fixed", text: "Exit code was 0 when a hook failed. It is now the hook's own code." },
    ],
  },
  {
    version: "3.8.1",
    date: "2026-07-27",
    title: "Patch",
    notes: [{ kind: "fixed", text: "Colour output is off when stdout is not a TTY, as the docs always said." }],
  },
];

const FLAGS = [
  { flag: "--since <tag>", cmd: "diff", does: "Only files changed after <tag>" },
  { flag: "--dry-run", cmd: "all", does: "Print what would change, write nothing" },
  { flag: "--json", cmd: "all", does: "Machine-readable output on stdout" },
  { flag: "--jobs <n>", cmd: "sync", does: "Parallel workers (default: cores - 1)" },
  { flag: "--quiet", cmd: "all", does: "Errors only" },
];

const INSTALL: Record<string, string> = {
  curl: "curl -fsSL get.grit.sh | sh",
  brew: "brew install grit",
  cargo: "cargo install grit-cli",
};

const KIND: Record<Kind, string> = {
  added: "bg-[#ffe600] text-black",
  changed: "bg-black text-white",
  fixed: "bg-white text-black",
  removed: "bg-[#d10000] text-white",
};

function Command({ text }: { text: string }) {
  return (
    <div className="flex items-stretch">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap border-[3px] border-r-0 border-black bg-black px-4 py-3 text-sm text-white">
        <span className="text-[#ffe600]">$ </span>
        {text}
      </code>
      <button
        className="g-btn shrink-0 bg-[#ffe600] px-4 text-sm font-bold uppercase"
        onClick={() => {
          navigator.clipboard?.writeText(text).catch(() => {});
          toast({ title: "COPIED", description: text });
        }}
      >
        Copy
      </button>
    </div>
  );
}

export function GritApp() {
  const [kind, setKind] = useState<"all" | Kind>("all");
  const [email, setEmail] = useState("");
  const shown = useMemo(
    () =>
      RELEASES.map((r) => ({ ...r, notes: r.notes.filter((n) => kind === "all" || n.kind === kind) })).filter(
        (r) => r.notes.length,
      ),
    [kind],
  );

  return (
    <>
      <header className="border-b-[3px] border-black">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3 sm:px-6">
          <span className="bg-black px-2 py-0.5 text-lg font-extrabold text-[#ffe600]">GRIT</span>
          <nav className="ml-auto flex gap-4 text-sm font-bold uppercase">
            <a href="#install" className="underline-offset-4 hover:underline">
              Install
            </a>
            <a href="#releases" className="underline-offset-4 hover:underline">
              Releases
            </a>
            <a href="#flags" className="hidden underline-offset-4 hover:underline sm:inline">
              Flags
            </a>
          </nav>
        </div>
      </header>

      <div className="overflow-hidden border-b-[3px] border-black bg-[#ffe600] py-2 text-sm font-bold uppercase" aria-hidden>
        <div className="g-marquee">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k} className="flex shrink-0 gap-10 pr-10">
              {["4.0.0 is out", "no daemon", "one binary", "38ms cold start", "MIT licensed", "zero telemetry"].map((t) => (
                <span key={t}>★ {t}</span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <section className="grid gap-10 py-14 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div className="min-w-0">
            <p className="text-sm font-bold uppercase">v4.0.0 · 2026-12-02</p>
            <h1 className="mt-4 text-5xl font-extrabold leading-[1.08] tracking-[-0.05em] sm:text-7xl">
              Sync files.
              <br />
              <span className="g-hl">Nothing else.</span>
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-relaxed">
              grit keeps two folders identical over SSH. It does not have an account, a dashboard, a plugin store or
              a daemon. It has five flags and it exits when it is done.
            </p>
          </div>
          <div id="install" className="g-box min-w-0 p-5">
            <p className="mb-3 text-sm font-bold uppercase">Install</p>
            <Tabs defaultValue="curl">
              <TabsList className="mb-3 h-auto rounded-none border-[3px] border-black bg-white p-0">
                {Object.keys(INSTALL).map((k) => (
                  <TabsTrigger
                    key={k}
                    value={k}
                    className="rounded-none px-4 py-1.5 font-bold uppercase data-[state=active]:bg-black data-[state=active]:text-[#ffe600]"
                  >
                    {k}
                  </TabsTrigger>
                ))}
              </TabsList>
              {Object.entries(INSTALL).map(([k, v]) => (
                <TabsContent key={k} value={k}>
                  <Command text={v} />
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </section>

        <Alert className="g-box rounded-none border-[3px] border-black bg-[#ffe600]">
          <AlertTitle className="font-extrabold uppercase">Breaking in 4.0</AlertTitle>
          <AlertDescription>
            gritd is gone and .gritrc is now grit.toml. Run <code className="bg-black px-1 text-[#ffe600]">grit migrate</code>{" "}
            once per repo. Nothing else changes.
          </AlertDescription>
        </Alert>

        <section id="releases" className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-black pb-3">
            <h2 className="text-3xl font-extrabold uppercase tracking-[-0.04em]">Releases</h2>
            <div className="flex flex-wrap gap-0" role="group" aria-label="Filter changes">
              {(["all", "added", "changed", "fixed", "removed"] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setKind(k)}
                  aria-pressed={kind === k}
                  className={cn(
                    "-ml-[3px] border-[3px] border-black px-3 py-1 text-xs font-bold uppercase first:ml-0",
                    kind === k ? "bg-black text-[#ffe600]" : "bg-white hover:bg-[#ffe600]",
                  )}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
          <Accordion type="multiple" defaultValue={["4.0.0"]} className="mt-6 grid gap-5">
            {shown.map((r) => (
              <AccordionItem key={r.version} value={r.version} className="g-box border-b-[3px]">
                <AccordionTrigger className="px-4 py-3 hover:no-underline">
                  <span className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1 text-left">
                    <span className="text-xl font-extrabold">{r.version}</span>
                    <span className="text-sm font-bold uppercase">{r.title}</span>
                    <span className="text-xs text-[#595959]">{r.date}</span>
                  </span>
                </AccordionTrigger>
                <AccordionContent className="px-4">
                  <ul className="grid gap-2 border-t-[3px] border-black pt-4">
                    {r.notes.map((n, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm">
                        <span className={cn("w-20 shrink-0 border-2 border-black text-center text-[11px] font-bold uppercase", KIND[n.kind])}>
                          {n.kind}
                        </span>
                        <span className="min-w-0">{n.text}</span>
                      </li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <section id="flags" className="mt-16">
          <h2 className="border-b-[3px] border-black pb-3 text-3xl font-extrabold uppercase tracking-[-0.04em]">
            Every flag
          </h2>
          <div className="g-box mt-6 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b-[3px] border-black bg-black hover:bg-black">
                  <TableHead className="font-bold uppercase text-[#ffe600]">Flag</TableHead>
                  <TableHead className="font-bold uppercase text-[#ffe600]">Command</TableHead>
                  <TableHead className="font-bold uppercase text-[#ffe600]">Does</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {FLAGS.map((f) => (
                  <TableRow key={f.flag} className="border-b-2 border-black hover:bg-[#ffe600]">
                    <TableCell className="whitespace-nowrap font-bold">{f.flag}</TableCell>
                    <TableCell>{f.cmd}</TableCell>
                    <TableCell className="min-w-[14rem]">{f.does}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        <section className="mt-16 grid gap-6 border-[3px] border-black bg-black p-6 text-white sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <h2 className="text-2xl font-extrabold uppercase tracking-[-0.04em] text-[#ffe600]">Release mail</h2>
            <p className="mt-2 text-sm text-white/80">One plain-text email per release. No tracking pixel.</p>
          </div>
          <form
            className="flex min-w-0"
            onSubmit={(e) => {
              e.preventDefault();
              toast({ title: "SUBSCRIBED", description: email || "you@example.com" });
              setEmail("");
            }}
          >
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              aria-label="Email"
              className="h-11 min-w-0 rounded-none border-[3px] border-r-0 border-white bg-black text-white placeholder:text-white/50"
            />
            <button className="shrink-0 border-[3px] border-white bg-[#ffe600] px-4 text-sm font-bold uppercase text-black">
              Send
            </button>
          </form>
        </section>
      </main>
      <footer className="border-t-[3px] border-black">
        <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 px-4 py-4 text-xs font-bold uppercase sm:px-6">
          <span>grit · MIT · made by four people</span>
          <span>no cookies on this page</span>
        </div>
      </footer>
      <Toaster />
    </>
  );
}
