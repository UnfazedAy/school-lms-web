"use client";

import type { CSSProperties } from "react";

type Option = { id: string; label: string };

export function Segmented({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: readonly Option[];
  value: number;
  onChange: (index: number) => void;
}) {
  return (
    <div className="seg mt-5" style={{ "--i": value, "--n": options.length } as CSSProperties}>
      {options.map((o, idx) => (
        <label
          key={o.id}
          className="relative cursor-pointer rounded py-3 text-center text-sm font-medium text-muted has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
        >
          <input
            type="radio"
            name={name}
            value={o.id}
            checked={value === idx}
            onChange={() => onChange(idx)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
          {o.label}
        </label>
      ))}
    </div>
  );
}