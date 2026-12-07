"use client";

import { useState } from "react";
import { CopyButton } from "../site/CopyButton";
import { SERIF } from "../site/fonts";
import { Controls } from "./Controls";
import { COMPONENTS } from "./components";
import { metaById } from "./metas";
import { defaultValues, usageSnippet, type ControlValue, type ControlValues } from "./types";

const GITHUB_SHARED = "https://github.com/iksnerd/react-pretext/blob/main/lib/effects/shared.ts";

export function Workbench({ id, source }: { id: string; source: string }) {
  const meta = metaById(id);
  const [text, setText] = useState(meta?.sampleText ?? "");
  const [values, setValues] = useState<ControlValues>(meta ? defaultValues(meta) : {});
  if (!meta) return null;

  const { Component, componentName } = COMPONENTS[id];
  const usage = usageSnippet(meta, componentName, text, values);
  const set = (key: string, value: ControlValue) => setValues((v) => ({ ...v, [key]: value }));

  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
      <div className="min-w-0 lg:col-span-8">
        <div className="border border-rule bg-sheet p-6 sm:p-8">
          {/* key: remount when the text changes so one-shot effects play again. */}
          <Component key={text} text={text} fontFamily={SERIF} {...values} />
        </div>
        {meta.hint && <p className="mt-3 text-[16px] text-ink-2">{meta.hint}</p>}
      </div>

      <aside className="lg:col-span-4">
        <label htmlFor="your-text" className="block text-[16px]">
          Your text
        </label>
        <textarea
          id="your-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          className="mt-1.5 block w-full resize-y border border-rule bg-sheet p-3 text-[17px] leading-[1.5]"
        />
        <div className="mt-6">
          <Controls controls={meta.controls} values={values} onChange={set} />
        </div>
        <button
          type="button"
          onClick={() => {
            setText(meta.sampleText);
            setValues(defaultValues(meta));
          }}
          className="mt-6 text-[16px] underline underline-offset-4 decoration-ink/40 hover:decoration-ink"
        >
          Reset to the sample
        </button>
      </aside>

      <section className="min-w-0 border-t border-rule pt-10 lg:col-span-12">
        <div className="grid grid-cols-1 gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-4">
            <h2 className="text-[26px] leading-[1.15] font-medium">Use it</h2>
            <p className="mt-3 max-w-[36ch] text-[17px] leading-[1.55] text-ink-2">
              Copy the file into <code className="font-mono text-[14px]">lib/effects/</code>, along with{" "}
              <a href={GITHUB_SHARED} className="underline underline-offset-4 hover:text-ink">
                shared.ts
              </a>
              . It needs <code className="font-mono text-[14px]">@chenglou/pretext</code> and a loaded
              font.
            </p>
          </div>
          <div className="min-w-0 lg:col-span-8">
            <div className="flex items-start justify-between gap-3 border border-rule bg-paper-2 p-4">
              <pre className="min-w-0 whitespace-pre-wrap break-words font-mono text-[13px] leading-[1.65]">
                <code>{usage}</code>
              </pre>
              <CopyButton text={usage} />
            </div>
            <details className="mt-6">
              <summary className="flex cursor-pointer items-baseline justify-between gap-3 text-[17px]">
                <span className="underline underline-offset-4 decoration-ink/40">
                  The source, {source.split("\n").length} lines
                </span>
              </summary>
              <div className="mt-3 flex items-start justify-between gap-3 border border-rule bg-paper-2 p-4">
                <pre className="max-h-[520px] min-w-0 overflow-auto font-mono text-[12.5px] leading-[1.6]">
                  <code>{source}</code>
                </pre>
                <CopyButton text={source} />
              </div>
            </details>
          </div>
        </div>
      </section>
    </div>
  );
}
