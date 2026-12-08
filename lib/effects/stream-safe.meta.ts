import type { EffectMeta } from "./types";

export const meta: EffectMeta = {
  id: "stream-safe",
  name: "Stream-safe height",
  summary: "Text arrives word by word in two columns: one grows with the text, one reserves its final height first.",
  category: "Motion",
  sampleText:
    "A reply that is still arriving has not been laid out yet. Each new line pushes everything below it down. Measure the finished reply first and the footer never moves.",
  controls: [
    { type: "range", key: "speed", label: "Speed", min: 4, max: 40, step: 1, default: 18, unit: "words/s" },
  ],
  tileProps: { fontSize: 14 },
};
