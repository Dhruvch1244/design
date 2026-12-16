import type { Metadata } from "next";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Reveal } from "@/components/motion/reveal";
import { Link } from "@/components/link";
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
          <h1 className="display-tight mt-6 font-display text-6xl uppercase leading-[0.92] sm:text-8xl">
            Design
            <br />
            <span className="neon-headline">lessons.</span>
          </h1>
          <p className="measure mt-6 max-w-[52ch] text-lg text-muted-foreground">
            Small rules that separate a page that looks fine from one that looks
            expensive. Each comes with the reason, the CSS, a live before and
            after, and where this site follows it.
          </p>
          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <Link
              href="/philosophy/visual-craft"
              className="font-medium text-foreground transition-colors duration-300 ease-fluid hover:text-accent"
            >
              Read them as philosophy →
            </Link>
            <Link
              href="/skill"
              className="text-muted-foreground transition-colors duration-300 ease-fluid hover:text-accent"
            >
              Built into the dsgn Skill →
            </Link>
          </p>
        </section>
      </Reveal>

      <Lessons />
    </div>
  );
}
