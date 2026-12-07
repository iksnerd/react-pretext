"use client";

import { useMemo, useRef } from "react";
import { prepareWithSegments, layoutWithLines, measureLineStats } from "@chenglou/pretext";
import {
  DEFAULT_FONT_FAMILY,
  fontString,
  useContainerWidth,
  useFontLoaded,
} from "./shared";
import type { BaseEffectProps } from "./types";

const WEIGHT = 600;
const LINE_HEIGHT_RATIO = 1.15;

export type BalancedProps = BaseEffectProps & {
  /** Container limit in px. Also capped by the parent width. */
  width?: number;
  /** Set the text at the narrowest width that keeps the line count. */
  balanced?: boolean;
  /** Draw a bracket with the measured width under each line. */
  showWidths?: boolean;
};

export function Balanced({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 36,
  className,
  width = 520,
  balanced = true,
  showWidths = true,
}: BalancedProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const parentWidth = useContainerWidth(wrapperRef);
  const font = fontString(fontSize, fontFamily, WEIGHT);
  const ready = useFontLoaded(font);
  const lineHeight = Math.round(fontSize * LINE_HEIGHT_RATIO);
  const limit = Math.floor(Math.min(width, parentWidth));

  const layout = useMemo(() => {
    if (!ready || limit <= 0) return null;
    const prepared = prepareWithSegments(text, font);
    let setWidth = limit;
    if (balanced) {
      // Narrowest width that still breaks into the same number of lines.
      const lineCount = measureLineStats(prepared, limit).lineCount;
      let lo = 0;
      let hi = limit;
      while (hi - lo > 0.5) {
        const mid = (lo + hi) / 2;
        if (measureLineStats(prepared, mid).lineCount > lineCount) lo = mid;
        else hi = mid;
      }
      setWidth = Math.ceil(hi);
    }
    const { lines } = layoutWithLines(prepared, setWidth, lineHeight);
    return { lines, setWidth };
  }, [ready, limit, text, font, lineHeight, balanced]);

  return (
    <div ref={wrapperRef} className={className}>
      {layout && (
        <div role="img" aria-label={text} style={{ width: layout.setWidth }}>
          {layout.lines.map((line, i) => (
            <div key={i} aria-hidden="true">
              <div style={{ font, lineHeight: `${lineHeight}px`, height: lineHeight, whiteSpace: "pre" }}>
                {line.text.trimEnd()}
              </div>
              {showWidths && (
                <div className="mt-0.5 mb-2 flex flex-col items-start" style={{ width: line.width }}>
                  <div
                    style={{
                      boxSizing: "border-box",
                      width: line.width,
                      height: 6,
                      borderStyle: "solid",
                      borderWidth: "0 1px 1px 1px",
                      borderColor: "var(--fx-accent, #1f3fd6)",
                    }}
                  />
                  <div
                    className="flex w-full justify-center whitespace-nowrap text-[12px] tabular-nums"
                    style={{
                      fontFamily: "var(--font-mono, ui-monospace, monospace)",
                      color: "var(--fx-accent, #1f3fd6)",
                    }}
                  >
                    {Math.round(line.width)}px
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
