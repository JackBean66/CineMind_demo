// 画布比例切换器
import type { AspectRatio } from "@/types/schema";
import { ASPECT_RATIOS } from "@/lib/composition-detect";
import { cn } from "@/lib/utils";

interface AspectRatioPickerProps {
  value: AspectRatio;
  onChange: (ratio: AspectRatio) => void;
}

// 等比缩略图：用 SVG 表示画布形状
function RatioThumbnail({ w, h }: { w: number; h: number }) {
  const maxSize = 18;
  const ratio = w / h;
  let width = maxSize;
  let height = maxSize;
  if (ratio > 1) {
    height = maxSize / ratio;
  } else {
    width = maxSize * ratio;
  }
  return (
    <svg
      width={maxSize}
      height={maxSize}
      viewBox={`0 0 ${maxSize} ${maxSize}`}
      className="m-auto"
    >
      <rect
        x={(maxSize - width) / 2}
        y={(maxSize - height) / 2}
        width={width}
        height={height}
        className="stroke-current fill-none"
        strokeWidth={1.5}
      />
    </svg>
  );
}

export default function AspectRatioPicker({
  value,
  onChange,
}: AspectRatioPickerProps) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="caption mr-2 text-[0.6rem] text-paper-500">
        Ratio
      </span>
      {ASPECT_RATIOS.map((r) => (
        <button
          key={r.id}
          onClick={() => onChange(r.id)}
          className={cn(
            "flex h-9 w-12 flex-col items-center justify-center border transition-colors",
            value === r.id
              ? "border-paper-50 bg-paper-50 text-ink-950"
              : "border-ink-700 text-paper-400 hover:border-paper-400 hover:text-paper-100",
          )}
        >
          <RatioThumbnail w={r.w} h={r.h} />
          <span className="mt-0.5 font-mono text-[0.55rem]">{r.label}</span>
        </button>
      ))}
    </div>
  );
}
