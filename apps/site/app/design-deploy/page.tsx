import type { Metadata } from "next";
import { DriftlineApp } from "@/components/design-deploy/app";
import "./theme.css";

export const metadata: Metadata = {
  title: "Driftline — a dsgn showcase",
  description:
    "Driftline is a fictional edge-deploy console, built with @dhruvchoudhary/dsgn in the glass-dark-cyan voice.",
};

export default function DesignDeployPage() {
  return (
    <div data-showcase="driftline" className="min-h-dvh bg-background font-sans text-foreground antialiased">
      <DriftlineApp />
    </div>
  );
}
