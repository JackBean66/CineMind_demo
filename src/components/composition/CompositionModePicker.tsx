// 构图模式选择器：9 种构图模式横向切换
import type { CompositionMode } from "@/types/schema";
import { COMPOSITION_MODES } from "@/lib/composition-detect";
import { cn } from "@/lib/utils";

interface CompositionModePickerProps {
  value: CompositionMode;
  onChange: (mode: CompositionMode) => void;
}

export default function CompositionModePicker({
  value,
  onChange,
}: CompositionModePickerProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="caption mr-2 text-[0.6rem] text-paper-500">
        Mode
      </span>
      {COMPOSITION_MODES.map((m) => (
        <button
          key={m.id}
          onClick={() => onChange(m.id)}
          title={`${m.label} · ${m.expression}`}
          className={cn(
            "border px-2.5 py-1.5 text-[0.65rem] transition-colors",
            value === m.id
              ? "border-paper-50 bg-paper-50 text-ink-950"
              : "border-ink-700 text-paper-400 hover:border-paper-400 hover:text-paper-100",
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
