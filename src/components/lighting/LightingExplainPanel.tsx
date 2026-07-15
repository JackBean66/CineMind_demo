// Lighting 实时解释面板：光位变化后防抖 800ms 调 Brain 解释
import { useEffect, useRef, useState } from "react";
import { Brain, Loader2, AlertCircle } from "lucide-react";
import type { LightPosition } from "@/types/schema";
import { LIGHTING_MODES } from "@/lib/lighting-modes";
import { explainWhy } from "@/lib/deepseek";
import ExplainPopover from "@/components/explain/ExplainPopover";

interface LightingExplainPanelProps {
  enabledLights: LightPosition[];
  storyContext?: string;
}

function buildQuestion(lights: LightPosition[]): string {
  if (lights.length === 0) {
    return "在电影摄影中，完全不启用主光源（仅靠环境光）适合什么样的创作场景？这种处理如何影响画面情绪？";
  }
  const lightNames = lights
    .map((id) => LIGHTING_MODES.find((m) => m.id === id)?.label)
    .filter(Boolean)
    .join(" + ");
  return `请从专业电影灯光角度分析这套光位组合的考量和表达意图：${lightNames}。这种光位叠加如何塑造人物立体感、画面情绪与叙事氛围？适合什么样的故事类型？`;
}

export default function LightingExplainPanel({
  enabledLights,
  storyContext,
}: LightingExplainPanelProps) {
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );
  const abortRef = useRef<AbortController | null>(null);

  // 防抖 800ms 调 Brain
  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus("loading");
    setAnswer("");

    const timer = setTimeout(async () => {
      try {
        const result = await explainWhy(
          buildQuestion(enabledLights),
          storyContext,
          controller.signal,
        );
        setAnswer(result);
        setStatus("done");
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setStatus("error");
        setAnswer("Brain 暂时无法响应，请稍后重试。");
      }
    }, 800);

    return () => {
      clearTimeout(timer);
      abortRef.current?.abort();
    };
  }, [enabledLights, storyContext]);

  const activeSummary =
    enabledLights.length === 0
      ? "无主光源 · 仅环境光"
      : enabledLights
          .map((id) => LIGHTING_MODES.find((m) => m.id === id)?.label)
          .filter(Boolean)
          .join(" + ");

  return (
    <div className="flex h-full w-96 shrink-0 flex-col border-l border-ink-700 bg-ink-900">
      <div className="border-b border-ink-700 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Brain size={14} strokeWidth={1.5} className="text-paper-400" />
          <span className="caption text-[0.6rem] text-paper-400">
            Creative Explain · 专业解释
          </span>
        </div>
        <div className="font-display text-2xl font-semibold leading-tight">
          为什么这样打光
        </div>
        <p className="caption mt-1 text-[0.6rem] text-paper-500">
          光位变化后自动调 Brain 解释
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <p className="caption mb-2 text-[0.55rem] text-paper-500">
          Active Setup · 当前光位
        </p>
        <p className="mb-5 font-display text-lg font-medium text-paper-100">
          {activeSummary}
        </p>

        <div className="border-l-2 border-paper-700 pl-4">
          {status === "loading" && (
            <div className="flex items-center gap-2 py-4 text-paper-400">
              <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
              <span className="text-xs">Brain 正在分析光位组合...</span>
            </div>
          )}

          {status === "done" && (
            <p className="font-serif text-sm leading-relaxed text-paper-100">
              {answer}
            </p>
          )}

          {status === "error" && (
            <div className="flex items-center gap-2 py-4 text-red-400">
              <AlertCircle size={14} strokeWidth={1.5} />
              <span className="text-xs">{answer}</span>
            </div>
          )}
        </div>

        {/* 单光位深入解释 */}
        <div className="mt-8 border-t border-ink-700 pt-5">
          <p className="caption mb-3 text-[0.55rem] text-paper-500">
            Position Explain · 单光位解释
          </p>
          <div className="space-y-2">
            {LIGHTING_MODES.map((mode) => {
              const isActive = enabledLights.includes(mode.id);
              return (
                <div
                  key={mode.id}
                  className={`flex items-center justify-between border px-3 py-2 ${
                    isActive
                      ? "border-paper-700 bg-ink-850"
                      : "border-ink-800 bg-ink-900"
                  }`}
                >
                  <div className="leading-tight">
                    <div className="flex items-center gap-2 text-[0.7rem]">
                      <span
                        className={
                          isActive ? "text-paper-50" : "text-paper-300"
                        }
                      >
                        {mode.label}
                      </span>
                      {isActive && (
                        <span className="bg-paper-50 px-1 text-[0.5rem] text-ink-950">
                          ON
                        </span>
                      )}
                    </div>
                    <div className="caption mt-0.5 text-[0.5rem] text-paper-600">
                      {mode.expression}
                    </div>
                  </div>
                  <ExplainPopover
                    question={`为什么使用「${mode.label}」(${mode.labelEn})？请从专业电影灯光角度分析这种光位如何塑造人物、表达情绪、配合叙事。`}
                    context={storyContext}
                    label="为什么"
                    align="right"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
