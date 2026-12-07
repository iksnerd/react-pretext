"use client";

import type { Control } from "@/lib/effects/types";
import type { ControlValue, ControlValues } from "./types";

type ControlsProps = {
  controls: Control[];
  values: ControlValues;
  onChange: (key: string, value: ControlValue) => void;
};

export function Controls({ controls, values, onChange }: ControlsProps) {
  if (controls.length === 0) return null;
  return (
    <div className="flex flex-col gap-5">
      {controls.map((control) => {
        const id = `control-${control.key}`;
        const value = values[control.key];
        if (control.type === "range") {
          return (
            <div key={control.key}>
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor={id} className="text-[16px]">
                  {control.label}
                </label>
                <span className="font-mono text-[13px] tabular-nums text-ink-2">
                  {String(value)}
                  {control.unit ?? ""}
                </span>
              </div>
              <input
                id={id}
                type="range"
                min={control.min}
                max={control.max}
                step={control.step ?? 1}
                value={Number(value)}
                onChange={(e) => onChange(control.key, Number(e.target.value))}
                className="mt-1.5 block w-full"
              />
            </div>
          );
        }
        if (control.type === "toggle") {
          return (
            <label key={control.key} htmlFor={id} className="flex cursor-pointer items-center gap-3 text-[16px]">
              <input
                id={id}
                type="checkbox"
                checked={Boolean(value)}
                onChange={(e) => onChange(control.key, e.target.checked)}
                className="size-4 accent-blue"
              />
              {control.label}
            </label>
          );
        }
        return (
          <div key={control.key}>
            <label htmlFor={id} className="block text-[16px]">
              {control.label}
            </label>
            <select
              id={id}
              value={String(value)}
              onChange={(e) => onChange(control.key, e.target.value)}
              className="mt-1.5 block w-full border border-rule bg-sheet px-3 py-2 text-[16px]"
            >
              {control.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        );
      })}
    </div>
  );
}
