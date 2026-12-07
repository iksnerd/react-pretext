import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "shrinkwrap",
  name: "Shrinkwrap bubble",
  summary: "A chat bubble that is exactly as wide as its widest line, with no empty space on the right.",
  category: "Layout",
  sampleText:
    "I moved the review to the afternoon so Dana can join, and I booked the small room on the second floor.",
  controls: [
    { type: "range", key: "maxWidth", label: "Max width", min: 160, max: 560, step: 10, default: 320, unit: "px" },
    { type: "toggle", key: "compare", label: "Compare with plain CSS", default: true },
    { type: "select", key: "side", label: "Side", options: ["them", "you"], default: "them" },
  ],
};
