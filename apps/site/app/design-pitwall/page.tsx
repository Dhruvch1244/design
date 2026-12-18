import type { Metadata } from "next";
import { SectorApp } from "@/components/design-pitwall/app";
import "./theme.css";

export const metadata: Metadata = {
  title: "Sector — a dsgn showcase",
  description:
    "Sector is a fictional CI dashboard read like a race timing tower, built with @dhruvchoudhary/dsgn in the pit-lane world.",
};

export default function DesignPitwallPage() {
  return (
    <div data-showcase="sector" className="min-h-dvh bg-background text-foreground antialiased">
      <SectorApp />
    </div>
  );
}
