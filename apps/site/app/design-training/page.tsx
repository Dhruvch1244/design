import type { Metadata } from "next";
import { PlatewiseApp } from "@/components/design-training/app";
import "./theme.css";

export const metadata: Metadata = {
  title: "Platewise — a dsgn showcase",
  description:
    "Platewise is a fictional strength-training log, built with @dhruvchoudhary/dsgn in the iron-poster world.",
};

export default function DesignTrainingPage() {
  return (
    <div data-showcase="platewise" className="min-h-dvh bg-background text-foreground antialiased">
      <PlatewiseApp />
    </div>
  );
}
