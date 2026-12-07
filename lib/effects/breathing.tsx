"use client";

import { useEffect, useMemo, useRef } from "react";
import { layoutWithLines, prepareWithSegments } from "@chenglou/pretext";
import type { BaseEffectProps } from "./types";
import {
  DEFAULT_FONT_FAMILY,
  fontString,
  useContainerWidth,
  useFontLoaded,
  useInView,
  useReducedMotion,
} from "./shared";

export type BreathingProps = BaseEffectProps & {
  /** Seconds for one full breath. */
  period?: number;
  /** Phase offset between neighbouring lines, as a fraction of the period. */
  spread?: number;
  /** Lowest opacity of the wave. */
  depth?: number;
};

const SAMPLES = 16;

/** Opacity samples for one period of a cosine wave that peaks at `phase`. */
function waveKeyframes(depth: number, phase: number): Keyframe[] {
  return Array.from({ length: SAMPLES + 1 }, (_, step) => {
    const u = step / SAMPLES;
    const level = 0.5 + 0.5 * Math.cos(2 * Math.PI * (u - phase));
    return { opacity: depth + (1 - depth) * level, offset: u, easing: "linear" };
  });
}

function BreathingInner({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 26,
  className,
  period = 4,
  spread = 0.12,
  depth = 0.35,
}: BreathingProps) {
  const font = fontString(fontSize, fontFamily);
  const lineHeight = Math.round(fontSize * 1.5);
  const ready = useFontLoaded(font);
  const wrapRef = useRef<HTMLDivElement>(null);
  const width = useContainerWidth(wrapRef);
  const inView = useInView(wrapRef);
  const reduced = useReducedMotion();

  const lines = useMemo(() => {
    if (!ready || width <= 0 || text.trim() === "") return [];
    return layoutWithLines(prepareWithSegments(text, font), width, lineHeight).lines;
  }, [ready, width, text, font, lineHeight]);

  // Animations exist only while the effect is in view; leaving view cancels
  // them, which leaves every line at full opacity.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !inView || reduced || lines.length === 0) return;
    const animations = Array.from(wrap.children).map((el, i) =>
      el.animate(waveKeyframes(depth, i * spread), {
        duration: period * 1000,
        iterations: Infinity,
      })
    );
    return () => animations.forEach((animation) => animation.cancel());
  }, [inView, reduced, lines, period, spread, depth]);

  return (
    <div ref={wrapRef} role="img" aria-label={text} className={className}>
      {lines.length > 0 ? (
        lines.map((line, i) => (
          <div
            key={i}
            aria-hidden="true"
            style={{ font, lineHeight: `${lineHeight}px`, height: lineHeight, whiteSpace: "pre" }}
          >
            {line.text.trimEnd()}
          </div>
        ))
      ) : (
        <div aria-hidden="true" style={{ font, lineHeight: `${lineHeight}px`, opacity: 0 }}>
          {text}
        </div>
      )}
    </div>
  );
}

export function Breathing(props: BreathingProps) {
  return <BreathingInner key={props.text} {...props} />;
}
