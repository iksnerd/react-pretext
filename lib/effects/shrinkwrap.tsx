"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { prepareWithSegments, layoutWithLines } from "@chenglou/pretext";
import {
  DEFAULT_FONT_FAMILY,
  fontString,
  useContainerWidth,
  useFontLoaded,
} from "./shared";
import type { BaseEffectProps } from "./types";

const PAD_X = 14;
const PAD_Y = 10;
const LINE_HEIGHT_RATIO = 1.4;

export type ShrinkwrapProps = BaseEffectProps & {
  /** Widest the bubble may be, in px. Also capped by the parent width. */
  maxWidth?: number;
  /** Also draw the plain CSS bubble, with its wasted width marked. */
  compare?: boolean;
  /** Which side of the chat the bubble sits on. */
  side?: "them" | "you";
};

type BubbleProps = {
  side: "them" | "you";
  font: string;
  lineHeight: number;
  /** Border-box width in px. Omit to let the bubble size itself. */
  width?: number;
  maxWidth?: number;
  wastedPx?: number;
  children: ReactNode;
};

function Bubble({ side, font, lineHeight, width, maxWidth, wastedPx = 0, children }: BubbleProps) {
  return (
    <div
      className="relative overflow-hidden"
      style={{
        boxSizing: "border-box",
        font,
        lineHeight: `${lineHeight}px`,
        padding: `${PAD_Y}px ${PAD_X}px`,
        width,
        maxWidth,
        background: side === "you" ? "var(--fx-accent, #1f3fd6)" : "var(--fx-surface, #e5e8e3)",
        color: side === "you" ? "#fff" : "inherit",
      }}
    >
      {children}
      {wastedPx > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0"
          style={{ width: wastedPx, background: "var(--fx-mark, #f2e15a)", opacity: 0.85 }}
        />
      )}
    </div>
  );
}

function Caption({ children, warn = false }: { children: ReactNode; warn?: boolean }) {
  return (
    <p
      className="font-mono text-[12px] tabular-nums"
      style={{
        fontFamily: "var(--font-mono, ui-monospace, monospace)",
        color: warn ? "var(--fx-warn, #b8281f)" : "var(--fx-muted, #474d54)",
      }}
    >
      {children}
    </p>
  );
}

export function Shrinkwrap({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 17,
  className,
  maxWidth = 320,
  compare = true,
  side = "them",
}: ShrinkwrapProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const parentWidth = useContainerWidth(wrapperRef);
  const font = fontString(fontSize, fontFamily, 400);
  const ready = useFontLoaded(font);
  const lineHeight = Math.round(fontSize * LINE_HEIGHT_RATIO);
  const limit = Math.floor(Math.min(maxWidth, parentWidth));

  const fit = useMemo(() => {
    if (!ready || limit <= 0) return null;
    // The padding sits on the bubble, so the text is measured inside it.
    const inner = Math.max(1, limit - 2 * PAD_X);
    const { lines } = layoutWithLines(prepareWithSegments(text, font), inner, lineHeight);
    const widest = Math.ceil(lines.reduce((max, line) => Math.max(max, line.width), 0));
    const shrunk = widest + 2 * PAD_X;
    // CSS sizes a wrapped bubble to its container limit, not to its text.
    const plain = lines.length > 1 ? limit : shrunk;
    return { lines, shrunk, plain };
  }, [ready, limit, text, font, lineHeight]);

  const align = side === "you" ? "items-end" : "items-start";

  return (
    <div ref={wrapperRef} className={`flex flex-col gap-4 ${align} ${className ?? ""}`}>
      {fit ? (
        <>
          <div className={`flex flex-col gap-1.5 ${align}`}>
            {compare && <Caption>Width from pretext, {fit.shrunk}px</Caption>}
            <div role="img" aria-label={text}>
              <Bubble side={side} font={font} lineHeight={lineHeight} width={fit.shrunk}>
                {fit.lines.map((line, i) => (
                  <div
                    key={i}
                    aria-hidden="true"
                    style={{ height: lineHeight, whiteSpace: "pre" }}
                  >
                    {line.text.trimEnd()}
                  </div>
                ))}
              </Bubble>
            </div>
          </div>
          {compare && (
            <div className={`flex flex-col gap-1.5 ${align}`}>
              <Caption>Plain CSS, {fit.plain}px</Caption>
              <Bubble
                side={side}
                font={font}
                lineHeight={lineHeight}
                width={fit.plain}
                wastedPx={fit.plain - fit.shrunk}
              >
                {text}
              </Bubble>
              <Caption warn={fit.plain > fit.shrunk}>
                Empty space: {fit.plain - fit.shrunk}px
              </Caption>
            </div>
          )}
        </>
      ) : (
        <Bubble side={side} font={font} lineHeight={lineHeight} maxWidth={limit > 0 ? limit : undefined}>
          {text}
        </Bubble>
      )}
    </div>
  );
}
