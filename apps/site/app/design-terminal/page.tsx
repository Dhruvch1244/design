import type { Metadata } from "next";
import { BurrowApp } from "@/components/design-terminal/app";
import "./theme.css";

export const metadata: Metadata = {
  title: "Burrow — a dsgn showcase",
  description:
    "Burrow is a fictional homelab monitor you drive from a prompt, built with @dhruvchoudhary/dsgn in the terminal-phosphor world.",
};

export default function DesignTerminalPage() {
  return (
    <div data-showcase="burrow" className="min-h-dvh bg-background text-foreground antialiased">
      <BurrowApp />
    </div>
  );
}
