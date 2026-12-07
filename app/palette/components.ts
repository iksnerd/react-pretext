// Client-only: imported by the gallery and the workbench, never by a server page.
import { LineReveal } from "@/lib/effects/line-reveal";
import { Typewriter } from "@/lib/effects/typewriter";
import { BlurStack } from "@/lib/effects/blur-stack";
import { Breathing } from "@/lib/effects/breathing";
import { MagnetLines } from "@/lib/effects/magnet-lines";
import { Scatter } from "@/lib/effects/scatter";
import { StoneFlow } from "@/lib/effects/stone-flow";
import { Spectrum } from "@/lib/effects/spectrum";
import { Shrinkwrap } from "@/lib/effects/shrinkwrap";
import { FitBox } from "@/lib/effects/fit-box";
import { Balanced } from "@/lib/effects/balanced";
import { Shaped } from "@/lib/effects/shaped";
import { InkSweep } from "@/lib/effects/ink-sweep";
import { WidthTide } from "@/lib/effects/width-tide";
import { TypefaceCompare } from "@/lib/effects/typeface-compare";
import { StreamSafe } from "@/lib/effects/stream-safe";
import type { EffectComponent } from "./types";

type Registered = { componentName: string; Component: EffectComponent };

// Each effect has its own props, so they are widened to one shape here. The
// palette only passes props that the effect's controls name.
const reg = (componentName: string, component: unknown): Registered => ({
  componentName,
  Component: component as EffectComponent,
});

export const COMPONENTS: Record<string, Registered> = {
  "line-reveal": reg("LineReveal", LineReveal),
  typewriter: reg("Typewriter", Typewriter),
  "blur-stack": reg("BlurStack", BlurStack),
  breathing: reg("Breathing", Breathing),
  "magnet-lines": reg("MagnetLines", MagnetLines),
  scatter: reg("Scatter", Scatter),
  "stone-flow": reg("StoneFlow", StoneFlow),
  spectrum: reg("Spectrum", Spectrum),
  shrinkwrap: reg("Shrinkwrap", Shrinkwrap),
  "fit-box": reg("FitBox", FitBox),
  balanced: reg("Balanced", Balanced),
  shaped: reg("Shaped", Shaped),
  "ink-sweep": reg("InkSweep", InkSweep),
  "width-tide": reg("WidthTide", WidthTide),
  "typeface-compare": reg("TypefaceCompare", TypefaceCompare),
  "stream-safe": reg("StreamSafe", StreamSafe),
};
