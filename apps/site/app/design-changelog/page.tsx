import type { Metadata } from "next";
import { GritApp } from "@/components/design-changelog/app";
import "./theme.css";

export const metadata: Metadata = {
  title: "Grit — a dsgn showcase",
  description:
    "Grit is a fictional command-line tool's release notes, built with @dhruvchoudhary/dsgn in the brutalist-mono voice.",
};

export default function DesignChangelogPage() {
  return (
    <div data-showcase="grit" className="min-h-dvh bg-background text-foreground antialiased">
      <GritApp />
    </div>
  );
}
