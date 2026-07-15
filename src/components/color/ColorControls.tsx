// Color 控件面板：Brain 推荐风格 + 3 滑块（饱和度/对比度/颗粒）
import { Palette, Sparkles, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ColorControlsProps {
  recommendedStyles: string[];
  selectedStyle: string;
  saturation: number;
  contrast: number;
  grain: number;
  isLoadingStyles: boolean;
  onSelectStyle: (style: string) => void;
  onRefreshStyles: () => void;
  onSaturationChange: (v: number) => void;
  onContrastChange: (v: number) => void;
  onGrainChange: (v: number) => void;
}

// 滑块组件
function ColorSlider({
  label,
  labelEn,
  value,
  onChange,
  hint,
}: {
  label: string;
  labelEn: string;
  value: number;
  onChange: (v: number) => void;
  hint: string;
}) {
  return (
    <div className="border-b border-ink-800 px-5 py-4">
      <div className="mb-3 flex items-baseline justify-between">
        <div className="leading-tight">
          <div className="text-xs text-paper-200">{label}</div>
          <div className="caption mt-0.5 text-[0.55rem] text-paper-600">
            {labelEn}
          </div>
        </div>
        <span className="font-display text-lg font-medium leading-none text-paper-50">
          {value}
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="camera-slider w-full"
      />
      <p className="caption mt-2 text-[0.55rem] text-paper-600">{hint}</p>
    </div>
  );
}

export default function ColorControls({
  recommendedStyles,
  selectedStyle,
  saturation,
  contrast,
  grain,
  isLoadingStyles,
  onSelectStyle,
  onRefreshStyles,
  onSaturationChange,
  onContrastChange,
  onGrainChange,
}: ColorControlsProps) {
  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-r border-ink-700 bg-ink-900">
      <div className="border-b border-ink-700 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Palette size={14} strokeWidth={1.5} className="text-paper-400" />
          <span className="caption text-[0.6rem] text-paper-400">
            Color Controls · 色彩参数
          </span>
        </div>
        <div className="font-display text-2xl font-semibold leading-tight">
          Brain 风格推荐
        </div>
        <p className="caption mt-1 text-[0.6rem] text-paper-500">
          基于故事情绪自动生成
        </p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* 风格推荐 */}
        <div className="border-b border-ink-700 p-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="caption text-[0.55rem] text-paper-500">
              Recommended Styles · 推荐风格
            </span>
            <button
              onClick={onRefreshStyles}
              className="flex items-center gap-1 text-[0.6rem] text-paper-500 transition-colors hover:text-paper-100"
            >
              {isLoadingStyles ? (
                <Loader2 size={10} strokeWidth={1.5} className="animate-spin" />
              ) : (
                <Sparkles size={10} strokeWidth={1.5} />
              )}
              重新生成
            </button>
          </div>

          {isLoadingStyles && recommendedStyles.length === 0 ? (
            <div className="flex items-center justify-center py-8 text-paper-500">
              <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
              <span className="ml-2 text-xs">Brain 推荐中...</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {recommendedStyles.map((style) => (
                <button
                  key={style}
                  onClick={() => onSelectStyle(style)}
                  className={cn(
                    "border px-3 py-3 text-center transition-colors",
                    selectedStyle === style
                      ? "border-paper-50 bg-paper-50 text-ink-950"
                      : "border-ink-700 text-paper-300 hover:border-paper-400 hover:text-paper-100",
                  )}
                >
                  <span className="text-[0.7rem] font-medium">{style}</span>
                </button>
              ))}
            </div>
          )}

          {recommendedStyles.length === 0 && !isLoadingStyles && (
            <p className="caption py-4 text-center text-[0.55rem] text-paper-600">
              请先在 Director Brain 完成故事分析
            </p>
          )}
        </div>

        {/* 当前选中风格 */}
        {selectedStyle && (
          <div className="border-b border-ink-700 bg-ink-850 px-5 py-3">
            <p className="caption text-[0.55rem] text-paper-500">
              Selected · 当前选中
            </p>
            <p className="mt-1 font-display text-lg font-medium text-paper-50">
              {selectedStyle}
            </p>
          </div>
        )}

        {/* 滑块区 */}
        <ColorSlider
          label="饱和度"
          labelEn="Saturation"
          value={saturation}
          onChange={onSaturationChange}
          hint="降低饱和度让画面更压抑、冷峻"
        />
        <ColorSlider
          label="对比度"
          labelEn="Contrast"
          value={contrast}
          onChange={onContrastChange}
          hint="高对比强化戏剧张力，低对比柔和梦幻"
        />
        <ColorSlider
          label="颗粒"
          labelEn="Grain"
          value={grain}
          onChange={onGrainChange}
          hint="胶片颗粒增加质感与年代感"
        />
      </div>

      <div className="border-t border-ink-700 p-4">
        <p className="caption text-[0.55rem] leading-relaxed text-paper-600">
          UI 保持黑白极简，
          <br />
          仅预览图启用彩色渲染。
        </p>
      </div>
    </div>
  );
}
