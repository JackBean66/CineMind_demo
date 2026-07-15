// 构图实时分析面板：显示当前识别结果 + 情感表达 + 调整建议
import { Activity, Target, Sparkles } from "lucide-react";
import type { CompositionAnalysis, CompositionMode } from "@/types/schema";
import { COMPOSITION_MODES } from "@/lib/composition-detect";
import { cn } from "@/lib/utils";
import ExplainPopover from "@/components/explain/ExplainPopover";

interface CompositionAnalysisPanelProps {
  selectedMode: CompositionMode;
  analysis: CompositionAnalysis | null;
  elementCount: number;
  storyContext?: string;
}

export default function CompositionAnalysisPanel({
  selectedMode,
  analysis,
  elementCount,
  storyContext,
}: CompositionAnalysisPanelProps) {
  const selectedMeta = COMPOSITION_MODES.find((m) => m.id === selectedMode);
  const detectedMeta = analysis
    ? COMPOSITION_MODES.find((m) => m.id === analysis.detectedType)
    : null;
  const isMatch = analysis?.detectedType === selectedMode;

  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-l border-ink-700 bg-ink-900">
      {/* 顶部状态 */}
      <div className="border-b border-ink-700 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Activity size={14} strokeWidth={1.5} className="text-paper-400" />
          <span className="caption text-[0.6rem] text-paper-400">
            Live Analysis · 实时分析
          </span>
        </div>
        <div className="font-display text-3xl font-semibold leading-tight">
          构图语义
        </div>
        <p className="caption mt-1 text-[0.6rem] text-paper-500">
          Composition Semantics
        </p>
      </div>

      {/* 内容 */}
      <div className="flex-1 overflow-y-auto p-5">
        {/* 用户选择的目标模式 */}
        <div className="mb-6">
          <p className="caption mb-2 text-[0.55rem] text-paper-500">
            Target Mode · 目标模式
          </p>
          <div className="flex items-center justify-between border border-ink-700 bg-ink-850 p-3">
            <div className="leading-tight">
              <div className="text-sm font-medium text-paper-100">
                {selectedMeta?.label ?? selectedMode}
              </div>
              <div className="caption mt-0.5 text-[0.55rem] text-paper-500">
                {selectedMeta?.labelEn}
              </div>
            </div>
            <ExplainPopover
              question={`请详细解释" ${selectedMeta?.label} "构图在电影创作中的作用与情感表达，以及适用场景。`}
              context={storyContext}
              label="为什么"
              align="right"
            />
          </div>
        </div>

        {/* 当前识别结果 */}
        <div className="mb-6">
          <p className="caption mb-2 text-[0.55rem] text-paper-500">
            Detected · 当前识别
          </p>
          {!analysis || elementCount === 0 ? (
            <div className="border border-dashed border-ink-700 p-4 text-center">
              <p className="caption text-[0.6rem] text-paper-600">
                拖动画布元素后
                <br />
                自动识别构图
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="border border-ink-700 bg-ink-850 p-3">
                <div className="flex items-center justify-between">
                  <div className="leading-tight">
                    <div className="text-sm font-medium text-paper-100">
                      {detectedMeta?.label ?? analysis.detectedType}
                    </div>
                    <div className="caption mt-0.5 text-[0.55rem] text-paper-500">
                      {detectedMeta?.labelEn}
                    </div>
                  </div>
                  <span
                    className={cn(
                      "px-1.5 py-0.5 text-[0.55rem]",
                      isMatch
                        ? "bg-paper-50 text-ink-950"
                        : "border border-ink-600 text-paper-400",
                    )}
                  >
                    {isMatch ? "匹配" : "接近"}
                  </span>
                </div>
                <div className="mt-3 flex items-start gap-2 border-t border-ink-700 pt-3">
                  <Sparkles
                    size={11}
                    strokeWidth={1.5}
                    className="mt-0.5 shrink-0 text-paper-400"
                  />
                  <p className="font-serif text-sm leading-relaxed text-paper-200">
                    {analysis.expression}
                  </p>
                </div>
              </div>

              {/* 匹配度 */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="caption flex items-center gap-1 text-[0.55rem] text-paper-500">
                    <Target size={10} strokeWidth={1.5} />
                    Match · 匹配度
                  </span>
                  <span className="font-mono text-[0.65rem] text-paper-300">
                    {analysis.matchScore}%
                  </span>
                </div>
                <div className="h-1 w-full bg-ink-800">
                  <div
                    className="h-full bg-paper-100 transition-all duration-300 ease-cinema"
                    style={{ width: `${analysis.matchScore}%` }}
                  />
                </div>
              </div>

              {/* 调整建议 */}
              {analysis.suggestion && (
                <div className="border-l-2 border-paper-500 bg-ink-850 p-3">
                  <p className="caption mb-1 text-[0.55rem] text-paper-500">
                    Suggestion · 建议
                  </p>
                  <p className="text-[0.7rem] leading-relaxed text-paper-300">
                    {analysis.suggestion}
                  </p>
                </div>
              )}

              {/* 深入解释 */}
              <ExplainPopover
                question={`为什么选择「${selectedMeta?.label}」构图来讲述当前的故事？请从专业电影创作的角度分析这种构图如何强化叙事与情绪。`}
                context={storyContext}
                label="深入了解构图选择"
                align="left"
              />
            </div>
          )}
        </div>

        {/* 元素统计 */}
        <div className="border-t border-ink-700 pt-4">
          <p className="caption mb-2 text-[0.55rem] text-paper-500">
            Stats · 统计
          </p>
          <div className="flex items-center justify-between text-[0.7rem]">
            <span className="text-paper-400">画布元素</span>
            <span className="font-mono text-paper-200">{elementCount}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
