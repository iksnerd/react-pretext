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

export type StreamSafeProps = BaseEffectProps & {
  /** Words that arrive per second. */
  speed?: number;
};
const LINE_HEIGHT_RATIO = 1.5;
const FOOTER_TEXT = "Your next message goes here";

type ColumnProps = {
  title: string;
  detail: string;
  lines: string[];
  lineHeight: number;
  font: string;
  reservedHeight?: number;
  moves: number;
  textRef?: React.RefObject<HTMLDivElement | null>;
};

function Column({ title, detail, lines, lineHeight, font, reservedHeight, moves, textRef }: ColumnProps) {
  return (
    <div className="min-w-0">
      <div className="text-sm font-medium">{title}</div>
      <div className="font-mono text-xs" style={{ color: "var(--fx-muted, #474d54)" }}>
        {detail}
      </div>
      <div className="mt-3" style={{ padding: 12, background: "var(--fx-surface, #e5e8e3)" }}>
        <div ref={textRef} style={{ minHeight: reservedHeight }}>
          {lines.map((line, index) => (
            <div key={index} style={{ font, lineHeight: `${lineHeight}px`, whiteSpace: "pre" }}>
              {line}
            </div>
          ))}
        </div>
        <div
          className="mt-2 pt-2 text-sm"
          style={{ borderTop: "1px dashed var(--fx-rule, #c3c8c3)", color: "var(--fx-muted, #474d54)" }}
        >
          {FOOTER_TEXT}
        </div>
      </div>
      <div className="mt-2 font-mono text-xs tabular-nums">
        Footer moved {moves} {moves === 1 ? "time" : "times"}
      </div>
    </div>
  );
}

function StreamSafeInner({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 17,
  className,
  speed = 18,
}: StreamSafeProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const width = useContainerWidth(textRef);
  const inView = useInView(wrapperRef);
  const reducedMotion = useReducedMotion();
  const font = fontString(fontSize, fontFamily);
  const ready = useFontLoaded(font);
  const lineHeight = Math.round(fontSize * LINE_HEIGHT_RATIO);

  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const [arrived, setArrived] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  // The stream starts the first time the effect is in view and does not restart on scroll.
  if (inView && !hasStarted) setHasStarted(true);

  const shownCount = reducedMotion ? words.length : arrived;
  const isFinished = shownCount >= words.length;

  const measured = useMemo(() => {
    if (!ready || width <= 0 || words.length === 0) return null;
    const prefixText = (count: number) => words.slice(0, count).join(" ");
    const lineCounts = words.map((_, index) =>
      layout(prepareWithSegments(prefixText(index + 1), font), width, lineHeight).lineCount
    );
    // Each new line after the first pushes the footer down once.
    const movesAfter = [0];
    lineCounts.forEach((count, index) => {
      const previous = index === 0 ? 0 : lineCounts[index - 1];
      movesAfter.push(movesAfter[index] + (previous > 0 && count > previous ? 1 : 0));
    });
    return {
      fullHeight: layout(prepareWithSegments(prefixText(words.length), font), width, lineHeight).height,
      movesAfter,
    };
  }, [ready, width, words, font, lineHeight]);

  useEffect(() => {
    if (!hasStarted || !inView || !measured || isFinished) return;
    const id = setInterval(() => setArrived((count) => count + 1), 1000 / speed);
    return () => clearInterval(id);
  }, [hasStarted, inView, measured, isFinished, speed]);

  const shownLines = useMemo(() => {
    if (!measured || shownCount === 0) return [];
    return layoutWithLines(prepareWithSegments(words.slice(0, shownCount).join(" "), font), width, lineHeight).lines.map(
      (line) => line.text
    );
  }, [measured, shownCount, words, font, width, lineHeight]);

  const moves = measured ? measured.movesAfter[Math.min(shownCount, words.length)] : 0;

  return (
    <div ref={wrapperRef} className={className}>
      <p className="sr-only">{text}</p>
      <div className="mb-4">
        <button
          type="button"
          onClick={() => setArrived(0)}
          disabled={!isFinished || reducedMotion}
          className="px-3 py-1.5 text-sm disabled:opacity-50"
          style={{ border: "1px solid var(--fx-rule, #c3c8c3)" }}
        >
          Play again
        </button>
      </div>
      <div aria-hidden="true" className="grid gap-6" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(14rem, 1fr))" }}>
        <Column
          title="Height follows the text"
          detail="height: auto"
          lines={shownLines}
          lineHeight={lineHeight}
          font={font}
          moves={moves}
          textRef={textRef}
        />
        <Column
          title="Height reserved by pretext"
          detail="minHeight: layout(prepare(fullText), width, lineHeight)"
          lines={shownLines}
          lineHeight={lineHeight}
          font={font}
          reservedHeight={measured?.fullHeight}
          moves={0}
        />
      </div>
    </div>
  );
}

export function StreamSafe(props: StreamSafeProps) {
  // A new text restarts the stream.
  return <StreamSafeInner key={props.text} {...props} />;
}
