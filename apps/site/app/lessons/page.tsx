import type { Metadata } from "next";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Reveal } from "@/components/motion/reveal";
import { Lessons, LESSON_COUNT } from "@/components/lessons/lessons";

export const metadata: Metadata = {
  title: "Design Lessons — Dhruv Choudhary",
  description:
    "Small design rules with a live before/after for each: OKLCH gradients, grain, hierarchy, spacing, layered shadows, concentric radii, type, easing and dark-mode depth.",
};

export default function LessonsPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-32">
      <Reveal>
        <section className="pt-10 sm:pt-16">
          <Eyebrow>Field notes · {LESSON_COUNT} lessons</Eyebrow>
          <h1 className="mt-6 font-display text-6xl uppercase leading-[0.92] tracking-wide sm:text-8xl">
            Design
            <br />
            <span className="neon-headline">lessons.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            Small rules that separate a page that looks fine from one that looks
            expensive. Each comes with the reason, the CSS, and a live before
            and after: drag the divider across and see the difference for
            yourself.
          </p>
        </section>
      </Reveal>

      <Lessons />
    </div>
  );
}
