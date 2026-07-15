// Camera 单参数滑块控件：支持枚举滑块（位置对应选项）+ 数值滑块
import { cn } from "@/lib/utils";

export interface CameraControlOption {
  value: string | number;
  label: string;
  // 该选项的简短解释（仅 tooltip 用，不显示）
  hint?: string;
}

interface CameraControlProps {
  label: string;
  labelEn: string;
  options: CameraControlOption[];
  value: string | number;
  unit?: string;
  onChange: (value: string | number) => void;
}

export default function CameraControl({
  label,
  labelEn,
  options,
  value,
  unit,
  onChange,
}: CameraControlProps) {
  const currentIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const max = options.length - 1;

  return (
    <div className="border-b border-ink-800 px-5 py-4">
      {/* 顶部：标签 + 当前值 */}
      <div className="mb-3 flex items-baseline justify-between">
        <div className="leading-tight">
          <div className="text-xs text-paper-200">{label}</div>
          <div className="caption mt-0.5 text-[0.55rem] text-paper-600">
            {labelEn}
          </div>
        </div>
        <div className="text-right">
          <span className="font-display text-lg font-medium leading-none text-paper-50">
            {options[currentIndex]?.label ?? value}
          </span>
          {unit && (
            <span className="caption ml-1 text-[0.6rem] text-paper-500">
              {unit}
            </span>
          )}
        </div>
      </div>

      {/* 滑块 */}
      <div className="relative">
        <input
          type="range"
          min={0}
          max={max}
          step={1}
          value={currentIndex}
          onChange={(e) => {
            const idx = Number(e.target.value);
            onChange(options[idx].value);
          }}
          className="camera-slider w-full"
        />

        {/* 选项刻度 */}
        <div className="mt-2 flex justify-between">
          {options.map((opt, idx) => (
            <button
              key={String(opt.value)}
              onClick={() => onChange(opt.value)}
              className={cn(
                "caption text-[0.5rem] transition-colors",
                idx === currentIndex
                  ? "text-paper-100"
                  : "text-paper-600 hover:text-paper-300",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
