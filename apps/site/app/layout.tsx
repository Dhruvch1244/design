import type { Metadata, Viewport } from "next";
import {
  Anton,
  Archivo,
  Archivo_Black,
  Barlow,
  Barlow_Condensed,
  Bebas_Neue,
  Bricolage_Grotesque,
  Fraunces,
  Fredoka,
  Hanken_Grotesk,
  Inter,
  JetBrains_Mono,
  Manrope,
  Nunito,
  Press_Start_2P,
  VT323,
} from "next/font/google";
import { SiteChrome } from "@/components/site-chrome";
import "./globals.css";

const bebasNeue = Bebas_Neue({
  variable: "--font-bebas",
  weight: "400",
  subsets: ["latin"],
});

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
});

// JetBrains Mono, not Space Mono, despite this site otherwise matching
// dhruvchoudhary.com's exact font stack — confirmed by directly rendering
// both side by side that Space Mono's "@" glyph is a near-flat shape
// almost indistinguishable from "a", which makes the site's own primary
// CTA ("npx @dhruvchoudhary/dsgn ...") read as garbled text. Legibility of
// a scoped npm package name in the hero beats exact brand-font parity on
// the mono face specifically.
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

// One face (or pair) per voice and world in the Remix panel; globals.css
// re-points --font-bebas/--font-hanken/--font-jetbrains to these under
// [data-voice]. preload:false keeps them out of the first paint: the
// browser fetches a face only once a voice that uses it is picked.
const vfFraunces = Fraunces({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-fraunces",
  axes: ["opsz", "SOFT"],
});
const vfManrope = Manrope({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-manrope",
});
const vfAnton = Anton({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-anton",
  weight: "400",
});
const vfInter = Inter({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-inter",
});
const vfBricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-bricolage",
  axes: ["wdth"],
});
const vfPixel = Press_Start_2P({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-pixel",
  weight: "400",
});
const vfVt = VT323({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-vt",
  weight: "400",
});
const vfArchivoBlack = Archivo_Black({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-archivo-black",
  weight: "400",
});
const vfArchivo = Archivo({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-archivo",
});
const vfBarlowC = Barlow_Condensed({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-barlow-c",
  weight: ["600", "800"],
  style: ["normal", "italic"],
});
const vfBarlow = Barlow({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-barlow",
  weight: ["400", "500", "600"],
});
const vfFredoka = Fredoka({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-fredoka",
});
const vfNunito = Nunito({
  subsets: ["latin"],
  preload: false,
  display: "swap",
  variable: "--vf-nunito",
});
const voiceFonts = [
  vfFraunces,
  vfManrope,
  vfAnton,
  vfInter,
  vfBricolage,
  vfPixel,
  vfVt,
  vfArchivoBlack,
  vfArchivo,
  vfBarlowC,
  vfBarlow,
  vfFredoka,
  vfNunito,
]
  .map((f) => f.variable)
  .join(" ");

export const metadata: Metadata = {
  title: "Dhruv Choudhary — a design philosophy, made usable",
  description:
    "A Claude Code Agent Skill built on a cross-AI design philosophy extracted from real shipped apps, plus dsgn: a component registry you install with one command.",
  metadataBase: new URL("https://design.dhruvchoudhary.com"),
  openGraph: {
    title: "Dhruv Choudhary — a design philosophy, made usable",
    description:
      "A Claude Code Agent Skill built on a cross-AI design philosophy extracted from real shipped apps, plus dsgn: a component registry you install with one command.",
    url: "https://design.dhruvchoudhary.com",
    siteName: "Dhruv Choudhary",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Dhruv Choudhary — a design philosophy, made usable",
    description:
      "A Claude Code Agent Skill built on a cross-AI design philosophy extracted from real shipped apps, plus dsgn: a component registry you install with one command.",
  },
};

// Matches dhruvchoudhary.com's own theme-color (#07080c, the void token) so
// the mobile browser chrome tints consistently across both properties
// instead of defaulting to white.
export const viewport: Viewport = {
  themeColor: "#07080c",
  colorScheme: "dark light",
};

// Sets data-theme before first paint (localStorage, falling back to system
// preference) so there's no flash of the wrong theme while React boots —
// same technique dhruvchoudhary.com uses, kept as an inline script rather
// than a client component specifically so it runs before hydration.
const THEME_SCRIPT = `(function () {
  try {
    var stored = localStorage.getItem('theme');
    var theme = stored || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    // No stored accent means "the voice's own accent" (cyan for the default
    // voice); globals.css keys voice accents on :not([data-accent]).
    var accent = localStorage.getItem('accent');
    if (accent) document.documentElement.setAttribute('data-accent', accent);
    var voice = localStorage.getItem('voice');
    if (voice) document.documentElement.setAttribute('data-voice', voice);
    var radius = localStorage.getItem('radius-scale');
    if (radius) document.documentElement.style.setProperty('--radius-scale', radius);
    var variants = ['a', 'b', 'c', 'd', 'e'];
    var variant = variants[Math.floor(Math.random() * variants.length)];
    document.documentElement.setAttribute('data-glow-variant', variant);
  } catch (e) {}
})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${hanken.variable} ${jetbrainsMono.variable} ${voiceFonts} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
