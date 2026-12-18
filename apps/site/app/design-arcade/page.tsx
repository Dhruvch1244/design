import type { Metadata } from "next";
import { StreakcadeApp } from "@/components/design-arcade/app";
import "./theme.css";

export const metadata: Metadata = {
  title: "Streakcade — a dsgn showcase",
  description:
    "Streakcade is a fictional habit tracker played like an arcade cabinet, built with @dhruvchoudhary/dsgn in the arcade-synth world.",
};

export default function DesignArcadePage() {
  return (
    <div data-showcase="streakcade" className="relative min-h-dvh bg-background text-foreground antialiased">
      <StreakcadeApp />
    </div>
  );
}
