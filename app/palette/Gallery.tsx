"use client";

import Link from "next/link";
import { useState } from "react";
import type { EffectCategory } from "@/lib/effects/types";
import type { EffectMeta } from "@/lib/effects/types";
import { SERIF } from "../site/fonts";
import { COMPONENTS } from "./components";
import { METAS } from "./metas";
import { defaultValues } from "./types";

const CATEGORIES: ("All" | EffectCategory)[] = ["All", "Reveal", "Pointer", "Layout", "Motion"];

function Tile({ meta }: { meta: EffectMeta }) {
  const { Component } = COMPONENTS[meta.id];
  return (
    <article className="flex min-w-0 flex-col border border-rule bg-sheet">
      <div className="relative h-[320px] overflow-hidden p-5">
        <Component text={meta.sampleText} fontFamily={SERIF} {...defaultValues(meta)} {...meta.tileProps} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-sheet to-transparent"
        />
      </div>
      <div className="mt-auto border-t border-rule p-4">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[22px] leading-[1.2] font-medium">
            <Link href={`/effects/${meta.id}`} className="underline-offset-4 hover:underline">
              {meta.name}
            </Link>
          </h2>
          <span className="shrink-0 text-[15px] text-ink-2">{meta.category}</span>
        </div>
        <p className="mt-1.5 text-[16px] leading-[1.45] text-ink-2">{meta.summary}</p>
      </div>
    </article>
  );
}

export function Gallery() {
  const [category, setCategory] = useState<"All" | EffectCategory>("All");
  const shown = category === "All" ? METAS : METAS.filter((m) => m.category === category);

  return (
    <>
      <div role="tablist" aria-label="Kind of effect" className="flex flex-wrap gap-x-6 gap-y-2">
        {CATEGORIES.map((name) => {
          const count = name === "All" ? METAS.length : METAS.filter((m) => m.category === name).length;
          const active = name === category;
          return (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(name)}
              className={`text-[18px] underline-offset-[6px] ${
                active ? "underline decoration-blue decoration-2 text-ink" : "text-ink-2 hover:text-ink hover:underline decoration-rule"
              }`}
            >
              {name}
              <span className="ml-1.5 font-mono text-[12px] text-ink-2">{count}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((meta) => (
          <Tile key={meta.id} meta={meta} />
        ))}
      </div>
    </>
  );
}
