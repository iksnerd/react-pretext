"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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

export type LineRevealProps = BaseEffectProps & {
  /** Delay between one line and the next, in ms. */
  stagger?: number;
  /** Where each line slides in from. */
  direction?: "up" | "left" | "alternate";
  /** How far each line travels, in px. */
  distance?: number;
};

const DURATION_MS = 700;
const EASING = "cubic-bezier(0.2, 0.7, 0.2, 1)";

function startOffset(direction: NonNullable<LineRevealProps["direction"]>, index: number, distance: number) {
  if (direction === "up") return `translate(0px, ${distance}px)`;
  const fromLeft = direction === "left" || index % 2 === 0;
  return `translate(${fromLeft ? -distance : distance}px, 0px)`;
}

function LineRevealInner({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 26,
  className,
  stagger = 90,
  direction = "up",
  distance = 28,
}: LineRevealProps) {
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

  const [isRevealed, setIsRevealed] = useState(false);
  const frameRef = useRef(0);
  const hasPlayedRef = useRef(false);

  // Two frames: the first commits the hidden state, the second starts the transition.
  const scheduleReveal = () => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = requestAnimationFrame(() => setIsRevealed(true));
    });
  };

  const hasLines = lines.length > 0;
  useEffect(() => {
    if (!inView || !hasLines || hasPlayedRef.current) return;
    hasPlayedRef.current = true;
    scheduleReveal();
  });

  useEffect(() => {
    const frames = frameRef;
    return () => cancelAnimationFrame(frames.current);
  }, []);

  const replay = () => {
    setIsRevealed(false);
    scheduleReveal();
  };

  const show = reduced || isRevealed;

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={text}
      onClick={replay}
      className={className}
      style={{ overflowX: "clip", cursor: "pointer" }}
    >
      {hasLines ? (
        lines.map((line, i) => (
          <div
            key={i}
            aria-hidden="true"
            style={{
              font,
              lineHeight: `${lineHeight}px`,
              height: lineHeight,
              whiteSpace: "pre",
              opacity: show ? 1 : 0,
              transform: show ? "translate(0px, 0px)" : startOffset(direction, i, distance),
              transition:
                show && !reduced
                  ? `opacity ${DURATION_MS}ms ease-out ${i * stagger}ms, transform ${DURATION_MS}ms ${EASING} ${i * stagger}ms`
                  : "none",
            }}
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

export function LineReveal(props: LineRevealProps) {
  return <LineRevealInner key={props.text} {...props} />;
}
