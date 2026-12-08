import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "typeface-compare",
  name: "Typeface compare",
  summary: "The same text in two typefaces on either side of a divider, each broken into lines at its own width.",
  category: "Motion",
  sampleText:
    "Set the same sentence in two typefaces and the paragraphs part ways. Widths differ, so lines break in different places and the count changes.",
  controls: [
    {
      type: "select",
      key: "pair",
      label: "Typefaces",
      options: ["serif / mono", "serif / sans", "sans / mono"],
      default: "serif / mono",
    },
    { type: "range", key: "split", label: "Divider", min: 0.35, max: 0.65, step: 0.01, default: 0.5 },
  ],
  hint: "Drag the divider.",
  tileProps: { fontSize: 13 },
};
