// Server-safe: only plain data. The effect components themselves are client
// modules and live in ./components.ts.
import type { EffectMeta } from "@/lib/effects/types";
import { meta as lineReveal } from "@/lib/effects/line-reveal.meta";
import { meta as typewriter } from "@/lib/effects/typewriter.meta";
import { meta as blurStack } from "@/lib/effects/blur-stack.meta";
import { meta as breathing } from "@/lib/effects/breathing.meta";
import { meta as magnetLines } from "@/lib/effects/magnet-lines.meta";
import { meta as scatter } from "@/lib/effects/scatter.meta";
import { meta as stoneFlow } from "@/lib/effects/stone-flow.meta";
import { meta as spectrum } from "@/lib/effects/spectrum.meta";
import { meta as shrinkwrap } from "@/lib/effects/shrinkwrap.meta";
import { meta as fitBox } from "@/lib/effects/fit-box.meta";
import { meta as balanced } from "@/lib/effects/balanced.meta";
import { meta as shaped } from "@/lib/effects/shaped.meta";
import { meta as inkSweep } from "@/lib/effects/ink-sweep.meta";
import { meta as widthTide } from "@/lib/effects/width-tide.meta";
import { meta as typefaceCompare } from "@/lib/effects/typeface-compare.meta";
import { meta as streamSafe } from "@/lib/effects/stream-safe.meta";

/** Order here is the order on the page. */
export const METAS: EffectMeta[] = [
  lineReveal,
  typewriter,
  blurStack,
  breathing,
  magnetLines,
  scatter,
  stoneFlow,
  spectrum,
  shrinkwrap,
  fitBox,
  balanced,
  shaped,
  inkSweep,
  widthTide,
  typefaceCompare,
  streamSafe,
];

export function metaById(id: string): EffectMeta | undefined {
  return METAS.find((m) => m.id === id);
}
