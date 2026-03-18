"use client";

import { AVAILABLE_MODELS } from "@/types/chat";

interface ModelSelectorProps {
  model: string;
  onModelChange: (model: string) => void;
  disabled?: boolean;
}

export function ModelSelector({
  model,
  onModelChange,
  disabled,
}: ModelSelectorProps) {
  return (
    <select
      value={model}
      onChange={(e) => onModelChange(e.target.value)}
      disabled={disabled}
      className="bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 disabled:opacity-50 cursor-pointer transition-colors hover:border-zinc-600"
    >
      {AVAILABLE_MODELS.map((m) => (
        <option key={m.id} value={m.id}>
          {m.name}
        </option>
      ))}
    </select>
  );
}
