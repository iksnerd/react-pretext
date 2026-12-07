"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { layout, layoutWithLines, prepareWithSegments } from "@chenglou/pretext";
import { clamp, fontString, useContainerWidth, useFontLoaded } from "./shared";
import type { BaseEffectProps } from "./types";

type Pair = "serif / mono" | "serif / sans" | "sans / mono";

/**
 * The `fontFamily` base prop is ignored here: the typefaces come from `pair`.
 */
export type TypefaceCompareProps = BaseEffectProps & {
  /** The two typefaces, left then right. */
  pair?: Pair;
  /** Where the divider starts, as a fraction of the width. */
  split?: number;
};
const FAMILIES = {
  serif: "Georgia, 'Times New Roman', serif",
  sans: "system-ui, -apple-system, 'Segoe UI', sans-serif",
  mono: "ui-monospace, 'SF Mono', Menlo, monospace",
} as const;

type Typeface = keyof typeof FAMILIES;

const PANE_PADDING = 16;
const MIN_INNER_WIDTH = 64;
const LABEL_HEIGHT = 20;
const KEY_STEP = 0.02;
const KEY_STEP_LARGE = 0.1;
const LINE_HEIGHT_RATIO = 1.5;

type PaneProps = {
  text: string;
  typeface: Typeface;
  fontSize: number;
  lineHeight: number;
  paneWidth: number;
  bodyHeight: number;
};

function Pane({ text, typeface, fontSize, lineHeight, paneWidth, bodyHeight }: PaneProps) {
  const font = fontString(fontSize, FAMILIES[typeface]);
  const ready = useFontLoaded(font);
  const innerWidth = Math.max(0, paneWidth - PANE_PADDING * 2);

  const laidOut = useMemo(
    () =>
      ready && innerWidth > 0 && text !== ""
        ? layoutWithLines(prepareWithSegments(text, font), innerWidth, lineHeight)
        : null,
    [ready, innerWidth, text, font, lineHeight]
  );

  return (
    <div
      aria-hidden="true"
      className="shrink-0 overflow-hidden"
      style={{ width: paneWidth, padding: PANE_PADDING }}
    >
      <div
        className="font-mono text-xs"
        style={{ color: "var(--fx-muted, #474d54)", height: LABEL_HEIGHT, lineHeight: `${LABEL_HEIGHT}px` }}
      >
        {typeface} · {laidOut?.lineCount ?? 0} {laidOut?.lineCount === 1 ? "line" : "lines"}
      </div>
      <div style={{ width: innerWidth, minHeight: bodyHeight }}>
        {laidOut?.lines.map((line, index) => (
          <div key={index} style={{ font, lineHeight: `${lineHeight}px`, whiteSpace: "pre" }}>
            {line.text}
          </div>
        ))}
      </div>
    </div>
  );
}

function TypefaceCompareInner({
  text,
  fontSize = 15,
  className,
  pair = "serif / mono",
  split = 0.5,
}: TypefaceCompareProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const totalWidth = useContainerWidth(wrapperRef);
  const [leftTypeface, rightTypeface] = pair.split(" / ") as [Typeface, Typeface];
  const lineHeight = Math.round(fontSize * LINE_HEIGHT_RATIO);
  const leftFont = fontString(fontSize, FAMILIES[leftTypeface]);
  const rightFont = fontString(fontSize, FAMILIES[rightTypeface]);
  const leftReady = useFontLoaded(leftFont);
  const rightReady = useFontLoaded(rightFont);

  // Keep each inner width above a floor so a narrow parent cannot squeeze
  // words into one-letter lines.
  const floorPosition = totalWidth > 0 ? (MIN_INNER_WIDTH + PANE_PADDING * 2) / totalWidth : 0.25;
  const minPosition = Math.min(0.5, Math.max(0.35, floorPosition));
  const maxPosition = 1 - minPosition;
  const [rawPosition, setRawPosition] = useState(split);
  const position = clamp(rawPosition, minPosition, maxPosition);

  // The body is as tall as the longer side at the narrowest the divider allows.
  const bodyHeight = useMemo(() => {
    if (!leftReady || !rightReady || totalWidth <= 0 || text === "") return 0;
    const narrowInner = Math.max(0, totalWidth * minPosition - PANE_PADDING * 2);
    return Math.max(
      layout(prepareWithSegments(text, leftFont), narrowInner, lineHeight).height,
      layout(prepareWithSegments(text, rightFont), narrowInner, lineHeight).height
    );
  }, [leftReady, rightReady, totalWidth, minPosition, text, leftFont, rightFont, lineHeight]);

  const leftWidth = totalWidth * position;

  const moveTo = (clientX: number) => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    setRawPosition((clientX - rect.left) / rect.width);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(event.clientX);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) moveTo(event.clientX);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    const next =
      event.key === "ArrowLeft"
        ? position - step
        : event.key === "ArrowRight"
          ? position + step
          : event.key === "Home"
            ? minPosition
            : event.key === "End"
              ? maxPosition
              : null;
    if (next === null) return;
    event.preventDefault();
    setRawPosition(next);
  };

  return (
    <div ref={wrapperRef} className={`relative flex ${className ?? ""}`}>
      <p className="sr-only">{text}</p>
      <Pane
        text={text}
        typeface={leftTypeface}
        fontSize={fontSize}
        lineHeight={lineHeight}
        paneWidth={leftWidth}
        bodyHeight={bodyHeight}
      />
      <Pane
        text={text}
        typeface={rightTypeface}
        fontSize={fontSize}
        lineHeight={lineHeight}
        paneWidth={totalWidth - leftWidth}
        bodyHeight={bodyHeight}
      />
      <div
        role="slider"
        tabIndex={0}
        aria-label="Divider position"
        aria-orientation="horizontal"
        aria-valuemin={Math.round(minPosition * 100)}
        aria-valuemax={Math.round(maxPosition * 100)}
        aria-valuenow={Math.round(position * 100)}
        aria-valuetext={`${Math.round(position * 100)}% left, ${Math.round((1 - position) * 100)}% right`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onKeyDown={onKeyDown}
        className="absolute top-0 bottom-0 flex w-6 cursor-ew-resize items-stretch justify-center"
        style={{ left: leftWidth - 12, touchAction: "none" }}
      >
        <div style={{ width: 2, background: "var(--fx-accent, #1f3fd6)" }} />
      </div>
    </div>
  );
}

export function TypefaceCompare(props: TypefaceCompareProps) {
  // A new initial split restarts the divider there.
  return <TypefaceCompareInner key={props.split} {...props} />;
}
