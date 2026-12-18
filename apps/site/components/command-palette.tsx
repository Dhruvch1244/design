"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/dsgn/command";
import { useCommandShortcut } from "@/components/shared/use-command-shortcut";
import { PHILOSOPHY_DOCS } from "@/lib/philosophy-docs";
import { CASE_STUDIES } from "@/lib/case-studies";

const PAGES = [
  { href: "/", label: "Home" },
  { href: "/philosophy", label: "Philosophy — root file" },
  ...PHILOSOPHY_DOCS.map((doc) => ({ href: `/philosophy/${doc.slug}`, label: `Philosophy — ${doc.title}` })),
  { href: "/case-studies", label: "Case Studies" },
  ...CASE_STUDIES.map((study) => ({ href: `/case-studies/${study.slug}`, label: `Case Study — ${study.name}` })),
  { href: "/components", label: "Components" },
  { href: "/examples", label: "Examples" },
  { href: "/theming", label: "Theming" },
  { href: "/lessons", label: "Design Lessons" },
];

/**
 * Owns the palette's open state and both ways into it: Cmd/Ctrl+K anywhere
 * on the site, and the "cmdk:open" event Nav's search button dispatches.
 * Decoupled from Nav via that event instead of lifted state/context, so
 * Nav doesn't need to know this component exists.
 */
export function CommandPalette() {
  // This component is lazy-loaded, client-only (site-chrome.tsx). A click on
  // the nav's search button before it arrived leaves a flag instead of being
  // lost, and the palette starts open.
  const [open, setOpen] = useState(() => {
    const w = window as Window & { __cmdkPending?: boolean };
    const pending = Boolean(w.__cmdkPending);
    w.__cmdkPending = false;
    return pending;
  });
  const router = useRouter();

  // ⌘/Ctrl+K is shared with the showcase palettes (see
  // components/shared/use-command-shortcut.ts), which is also where the guard
  // that stops the palette opening underneath an already-open dialog lives.
  useCommandShortcut([
    { key: "k", onTrigger: () => setOpen((v) => !v), ownsOpenModal: open },
  ]);

  useEffect(() => {
    function onCustomOpen() {
      (window as Window & { __cmdkPending?: boolean }).__cmdkPending = false;
      setOpen(true);
    }
    window.addEventListener("cmdk:open", onCustomOpen);
    return () => window.removeEventListener("cmdk:open", onCustomOpen);
  }, []);

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Jump to a page..." />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Pages">
          {PAGES.map((page) => (
            <CommandItem key={page.href} value={page.label} onSelect={() => go(page.href)}>
              {page.label}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="External">
          <CommandItem
            value="GitHub"
            onSelect={() => {
              setOpen(false);
              window.open("https://github.com/dhruvch1244/design", "_blank", "noreferrer");
            }}
          >
            GitHub
            <CommandShortcut>↗</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
