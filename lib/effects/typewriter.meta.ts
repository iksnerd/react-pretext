import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "typewriter",
  name: "Typewriter",
  summary: "Words appear one at a time in their final place, with a caret after the last one.",
  category: "Reveal",
  sampleText:
    "Dear reader, this note was written slowly. Every word waits its turn in the spot it will keep, so the page never shifts under your eyes.",
  controls: [
    { type: "range", key: "speed", label: "Speed", min: 2, max: 24, step: 1, default: 8, unit: "words/s" },
    { type: "toggle", key: "loop", label: "Loop", default: false },
    { type: "toggle", key: "caret", label: "Caret", default: true },
  ],
  hint: "Click the text to type it again.",
};
