import { Newsreader, Geist_Mono } from "next/font/google";

// No optical-size axis on purpose: the canvas that pretext measures with and
// the DOM must resolve to the same glyph widths.
export const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

export const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

/** CSS font-family value of the loaded serif, safe inside a canvas font string. */
export const SERIF = serif.style.fontFamily;

/** Build a canvas/CSS font shorthand for the serif. */
export function serifFont(sizePx: number, weight = 400, style: "normal" | "italic" = "normal") {
  return `${style === "italic" ? "italic " : ""}${weight} ${sizePx}px ${SERIF}`;
}
