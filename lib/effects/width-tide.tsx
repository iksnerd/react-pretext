"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { layout, layoutWithLines, prepareWithSegments } from "@chenglou/pretext";
import {
  DEFAULT_FONT_FAMILY,
  fontString,
  useContainerWidth,
  useFontLoaded,
  useInView,
  useReducedMotion,
} from "./shared";
import type { BaseEffectProps } from "./types";

export type WidthTideProps = BaseEffectProps & {
  /** Seconds for one full swing from wide to narrow and back. */
  period?: number;
  /** Narrowest width, as a fraction of the parent width. */
  min?: number;
  /** Show the ruler with the current width and line count. */
  showRuler?: boolean;
};
const LINE_HEIGHT_RATIO = 1.5;
const RULER_HEIGHT = 20;

export function WidthTide({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 22,
  className,
  period = 6,
  min = 0.45,
  showRuler = true,
}: WidthTideProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const parentWidth = useContainerWidth(wrapperRef);
  const inView = useInView(wrapperRef);
  const reducedMotion = useReducedMotion();
  const font = fontString(fontSize, fontFamily);
  const ready = useFontLoaded(font);
  const lineHeight = Math.round(fontSize * LINE_HEIGHT_RATIO);
  const animate = inView && !reducedMotion;

  // Progress through the swing, in periods. Kept in a ref so a pause in view
  // resumes where it stopped.
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!animate) return;
    let lastMs: number | null = null;
    let frame = 0;
    const tick = (nowMs: number) => {
      progressRef.current += lastMs === null ? 0 : (nowMs - lastMs) / 1000 / period;
      lastMs = nowMs;
      setProgress(progressRef.current);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animate, period]);

  const prepared = useMemo(
    () => (ready && text !== "" ? prepareWithSegments(text, font) : null),
    [ready, text, font]
  );

  const swing = reducedMotion ? 1 : 0.5 + 0.5 * Math.cos(progress * 2 * Math.PI);
  const boxWidth = parentWidth * (min + (1 - min) * swing);

  const laidOut = useMemo(
    () => (prepared && boxWidth > 0 ? layoutWithLines(prepared, boxWidth, lineHeight) : null),
    [prepared, boxWidth, lineHeight]
  );

  const reservedHeight = useMemo(
    () => (prepared && parentWidth > 0 ? layout(prepared, parentWidth * min, lineHeight).height : 0),
    [prepared, parentWidth, min, lineHeight]
  );

  return (
    <div ref={wrapperRef} className={className} role="img" aria-label={text}>
      {showRuler && (
        <div aria-hidden="true" style={{ height: RULER_HEIGHT }}>
          <div
            className="whitespace-nowrap font-mono text-xs"
            style={{ color: "var(--fx-muted, #474d54)", lineHeight: "14px" }}
          >
            {Math.round(boxWidth)} px · {laidOut?.lineCount ?? 0} {laidOut?.lineCount === 1 ? "line" : "lines"}
          </div>
          <div
            style={{
              width: boxWidth,
              height: 5,
              marginTop: 1,
              borderLeft: "1px solid var(--fx-accent, #1f3fd6)",
              borderRight: "1px solid var(--fx-accent, #1f3fd6)",
              borderBottom: "1px solid var(--fx-accent, #1f3fd6)",
            }}
          />
        </div>
      )}
      <div aria-hidden="true" style={{ width: boxWidth, minHeight: reservedHeight }}>
        {laidOut
          ? laidOut.lines.map((line, index) => (
              <div key={index} style={{ font, lineHeight: `${lineHeight}px`, whiteSpace: "pre" }}>
                {line.text}
              </div>
            ))
          : null}
      </div>
    </div>
  );
}
