// Lighting 光位控件：4 个 toggle 按钮（多选叠加）
import { Sun } from "lucide-react";
import type { LightPosition } from "@/types/schema";
import { LIGHTING_MODES } from "@/lib/lighting-modes";
import { cn } from "@/lib/utils";

interface LightingControlsProps {
  enabledLights: LightPosition[];
  onToggle: (light: LightPosition) => void;
}

// 光位图标：圆形主体 + 光源方向箭头
function LightIcon({
  angle,
  active,
}: {
  angle: number;
  active: boolean;
}) {
  // 把角度转换为箭头坐标
  const rad = (angle * Math.PI) / 180;
  const arrowX = 12 + Math.sin(rad) * 8;
  const arrowY = 12 - Math.cos(rad) * 8;
  return (
    <svg width={24} height={24} viewBox="0 0 24 24">
      {/* 主体圆形 */}
      <circle
        cx="12"
        cy="12"
        r="4"
        className={cn(
          "transition-colors",
          active ? "fill-paper-50 stroke-paper-50" : "fill-none stroke-paper-500",
        )}
        strokeWidth={1.5}
      />
      {/* 光线方向箭头 */}
      <line
        x1="12"
        y1="12"
        x2={arrowX}
        y2={arrowY}
        className={active ? "stroke-paper-50" : "stroke-paper-500"}
        strokeWidth={1.5}
      />
      <circle
        cx={arrowX}
        cy={arrowY}
        r="1.5"
        className={active ? "fill-paper-50" : "fill-paper-500"}
      />
    </svg>
  );
}

export default function LightingControls({
  enabledLights,
  onToggle,
}: LightingControlsProps) {
  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-r border-ink-700 bg-ink-900">
      <div className="border-b border-ink-700 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Sun size={14} strokeWidth={1.5} className="text-paper-400" />
          <span className="caption text-[0.6rem] text-paper-400">
            Light Positions · 光位
          </span>
        </div>
        <div className="font-display text-2xl font-semibold leading-tight">
          4 种光位
        </div>
        <p className="caption mt-1 text-[0.6rem] text-paper-500">
          可多选叠加 · 实时影响预览
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        <div className="grid grid-cols-2 gap-2">
          {LIGHTING_MODES.map((mode) => {
            const active = enabledLights.includes(mode.id);
            return (
              <button
                key={mode.id}
                onClick={() => onToggle(mode.id)}
                className={cn(
                  "group flex flex-col items-center gap-2 border p-4 transition-all duration-200",
                  active
                    ? "border-paper-50 bg-ink-800"
                    : "border-ink-700 hover:border-paper-400 hover:bg-ink-850",
                )}
              >
                <LightIcon angle={mode.iconAngle} active={active} />
                <div className="text-center leading-tight">
                  <div
                    className={cn(
                      "text-xs",
                      active ? "text-paper-50" : "text-paper-300",
                    )}
                  >
                    {mode.label}
                  </div>
                  <div className="caption mt-0.5 text-[0.5rem] text-paper-600">
                    {mode.labelEn}
                  </div>
                </div>
                <div
                  className={cn(
                    "text-center text-[0.6rem]",
                    active ? "text-paper-200" : "text-paper-600",
                  )}
                >
                  {mode.expression}
                </div>
              </button>
            );
          })}
        </div>

        {/* 当前激活光位说明 */}
        <div className="mt-5 border-t border-ink-700 pt-4">
          <p className="caption mb-2 text-[0.55rem] text-paper-500">
            Active Lights · 已启用
          </p>
          {enabledLights.length === 0 ? (
            <p className="text-[0.65rem] text-paper-600">
              未启用任何光位，预览将仅显示环境光
            </p>
          ) : (
            <div className="space-y-2">
              {enabledLights.map((id) => {
                const mode = LIGHTING_MODES.find((m) => m.id === id);
                if (!mode) return null;
                return (
                  <div
                    key={id}
                    className="border-l-2 border-paper-300 bg-ink-850 px-3 py-2"
                  >
                    <div className="text-[0.7rem] text-paper-100">
                      {mode.label} · {mode.labelEn}
                    </div>
                    <p className="mt-1 text-[0.6rem] leading-relaxed text-paper-400">
                      {mode.description}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-ink-700 p-4">
        <p className="caption text-[0.55rem] leading-relaxed text-paper-600">
          多光位叠加可创造更复杂的情绪。
          <br />
          例如「顺光 + 轮廓光」既能照亮主体又能从背景分离。
        </p>
      </div>
    </div>
  );
}
