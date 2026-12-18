import type { Metadata } from "next";
import { LullApp } from "@/components/design-journal/app";
import "./theme.css";

export const metadata: Metadata = {
  title: "Lull — a dsgn showcase",
  description:
    "Lull is a fictional bedtime journal and sleep log, built with @dhruvchoudhary/dsgn in the night-shift world.",
};

export default function DesignJournalPage() {
  return (
    <div data-showcase="lull" className="min-h-dvh text-foreground antialiased">
      <LullApp />
    </div>
  );
}
