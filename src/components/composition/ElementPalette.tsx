// 元素面板：左侧列出可拖入画布的几何元素 + 当前画布元素列表
import { Plus, Trash2, Shapes } from "lucide-react";
import type { CompositionElement } from "@/types/schema";
import { ELEMENT_PRESETS } from "@/lib/composition-detect";
import { cn } from "@/lib/utils";

interface ElementPaletteProps {
  elements: CompositionElement[];
  selectedId: string | null;
  onAdd: (type: CompositionElement["type"]) => void;
  onSelect: (id: string | null) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}

// 几何元素缩略图（纯 SVG 黑白）
function ElementThumbnail({
  type,
  size = 28,
}: {
  type: CompositionElement["type"];
  size?: number;
}) {
  const common = "stroke-paper-100 fill-paper-100";
  switch (type) {
    case "person":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="6" className={common} strokeWidth={0} />
        </svg>
      );
    case "building":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <rect x="6" y="4" width="12" height="16" className={common} />
        </svg>
      );
    case "tree":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <polygon points="12,3 22,21 2,21" className={common} />
        </svg>
      );
    case "sun":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <circle
            cx="12"
            cy="12"
            r="6"
            className="stroke-paper-100 fill-none"
            strokeWidth={2}
          />
          <circle cx="12" cy="12" r="2" className={common} />
        </svg>
      );
    case "rock":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <polygon points="4,18 8,8 16,10 20,18" className={common} />
        </svg>
      );
    case "door":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <rect x="8" y="2" width="8" height="20" className={common} />
        </svg>
      );
    default:
      return null;
  }
}

export default function ElementPalette({
  elements,
  selectedId,
  onAdd,
  onSelect,
  onRemove,
  onClear,
}: ElementPaletteProps) {
  return (
    <div className="flex h-full w-64 shrink-0 flex-col border-r border-ink-700 bg-ink-900">
      {/* 元素库 */}
      <div className="border-b border-ink-700 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Shapes size={14} strokeWidth={1.5} className="text-paper-400" />
          <span className="caption text-[0.6rem] text-paper-400">
            Element Library · 元素库
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {ELEMENT_PRESETS.map((preset) => (
            <button
              key={preset.type}
              onClick={() => onAdd(preset.type)}
              className="group flex aspect-square flex-col items-center justify-center gap-1.5 border border-ink-700 transition-colors duration-200 hover:border-paper-300 hover:bg-ink-800"
            >
              <ElementThumbnail type={preset.type} size={26} />
              <span className="text-[0.625rem] text-paper-400 group-hover:text-paper-100">
                {preset.label}
              </span>
            </button>
          ))}
        </div>
        <p className="caption mt-3 text-[0.55rem] leading-relaxed text-paper-600">
          点击添加至画布。元素位置可在画布中拖拽调整。
        </p>
      </div>

      {/* 当前画布元素列表 */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4">
          <span className="caption text-[0.6rem] text-paper-400">
            On Canvas · 画布元素
          </span>
          {elements.length > 0 && (
            <button
              onClick={onClear}
              className="text-[0.6rem] text-paper-500 transition-colors hover:text-red-400"
            >
              清空
            </button>
          )}
        </div>

        {elements.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="caption text-[0.6rem] text-paper-600">
              画布为空
              <br />
              从上方元素库添加
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-3 pb-4">
            {elements.map((el, idx) => {
              const preset = ELEMENT_PRESETS.find((p) => p.type === el.type);
              return (
                <div
                  key={el.id}
                  onClick={() => onSelect(selectedId === el.id ? null : el.id)}
                  className={cn(
                    "group mb-1.5 flex cursor-pointer items-center gap-3 border-l-2 px-3 py-2.5 transition-colors",
                    selectedId === el.id
                      ? "border-paper-50 bg-ink-800"
                      : "border-transparent hover:bg-ink-800/60",
                  )}
                >
                  <ElementThumbnail type={el.type} size={18} />
                  <div className="flex-1 leading-tight">
                    <div className="text-xs text-paper-200">
                      {preset?.label ?? el.type}
                    </div>
                    <div className="font-mono text-[0.6rem] text-paper-600">
                      #{String(idx + 1).padStart(2, "0")} · x{(el.x * 100).toFixed(0)} y{(el.y * 100).toFixed(0)}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(el.id);
                    }}
                    className="opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <Trash2
                      size={12}
                      strokeWidth={1.5}
                      className="text-paper-500 hover:text-red-400"
                    />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 底部提示 */}
      <div className="border-t border-ink-700 p-4">
        <div className="flex items-center gap-2 text-paper-600">
          <Plus size={10} strokeWidth={1.5} />
          <span className="caption text-[0.55rem]">
            拖入元素后，可调整尺寸/位置
          </span>
        </div>
      </div>
    </div>
  );
}
