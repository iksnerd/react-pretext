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

export type TypewriterProps = BaseEffectProps & {
  /** Words revealed per second. */
  speed?: number;
  /** Start again after the last word. */
  loop?: boolean;
  /** Show a caret after the last revealed word. */
  caret?: boolean;
};

const LOOP_PAUSE_MS = 1800;

type Token = { text: string; wordIndex: number };

function TypewriterInner({
  text,
  fontFamily = DEFAULT_FONT_FAMILY,
  fontSize = 26,
  className,
  speed = 8,
  loop = false,
  caret = true,
}: TypewriterProps) {
  const font = fontString(fontSize, fontFamily);
  const lineHeight = Math.round(fontSize * 1.5);
  const ready = useFontLoaded(font);
  const wrapRef = useRef<HTMLDivElement>(null);
  const width = useContainerWidth(wrapRef);
  const inView = useInView(wrapRef);
  const reduced = useReducedMotion();

  // Lines are laid out once at their final breaks; words are only shown or hidden.
  const { rows, totalWords } = useMemo(() => {
    if (!ready || width <= 0 || text.trim() === "") return { rows: [] as Token[][], totalWords: 0 };
    const lines = layoutWithLines(prepareWithSegments(text, font), width, lineHeight).lines;
    let wordCount = 0;
    const tokenRows = lines.map((line) =>
      line.text
        .trimEnd()
        .split(/(\s+)/)
        .filter((part) => part !== "")
        .map((part) => ({ text: part, wordIndex: /^\s+$/.test(part) ? -1 : wordCount++ }))
    );
    return { rows: tokenRows, totalWords: wordCount };
  }, [ready, width, text, font, lineHeight]);

  const [revealedCount, setRevealedCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  if (inView && !hasStarted) setHasStarted(true);

  const isTyping = hasStarted && inView && !reduced && totalWords > 0;
  useEffect(() => {
    if (!isTyping) return;
    if (revealedCount < totalWords) {
      const delayMs = Math.max(1000 / speed, revealedCount === 0 ? 400 : 0);
      const timer = setTimeout(() => setRevealedCount((count) => count + 1), delayMs);
      return () => clearTimeout(timer);
    }
    if (loop) {
      const timer = setTimeout(() => setRevealedCount(0), LOOP_PAUSE_MS);
      return () => clearTimeout(timer);
    }
  }, [isTyping, revealedCount, totalWords, speed, loop]);

  const shown = reduced ? totalWords : Math.min(revealedCount, totalWords);
  const isFinished = totalWords > 0 && shown >= totalWords;
  const barHeight = Math.round(fontSize * 1.1);

  const caretMark = (
    <span
      aria-hidden="true"
      className={inView && isFinished && !reduced ? "animate-pulse" : undefined}
      style={{ display: "inline-block", position: "relative", width: 0, height: lineHeight, verticalAlign: "top" }}
    >
      <span
        style={{
          position: "absolute",
          left: 2,
          top: Math.round((lineHeight - barHeight) / 2),
          width: 2,
          height: barHeight,
          backgroundColor: "currentColor",
        }}
      />
    </span>
  );

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={text}
      onClick={() => {
        setHasStarted(true);
        setRevealedCount(0);
      }}
      className={className}
      style={{ cursor: "pointer" }}
    >
      {rows.length > 0 ? (
        rows.map((tokens, rowIndex) => (
          <div
            key={rowIndex}
            aria-hidden="true"
            style={{ font, lineHeight: `${lineHeight}px`, height: lineHeight, whiteSpace: "pre" }}
          >
            {caret && shown === 0 && rowIndex === 0 ? caretMark : null}
            {tokens.map((token, tokenIndex) =>
              token.wordIndex < 0 ? (
                token.text
              ) : (
                <span key={tokenIndex}>
                  <span
                    style={{
                      opacity: token.wordIndex < shown ? 1 : 0,
                      transition: reduced ? "none" : "opacity 120ms ease-out",
                    }}
                  >
                    {token.text}
                  </span>
                  {caret && token.wordIndex === shown - 1 ? caretMark : null}
                </span>
              )
            )}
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

export function Typewriter(props: TypewriterProps) {
  return <TypewriterInner key={props.text} {...props} />;
}
