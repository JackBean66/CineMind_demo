// Color 实时解释面板：色彩参数变化后防抖 800ms 调 Brain 解释
import { useEffect, useRef, useState } from "react";
import { Brain, Loader2, AlertCircle } from "lucide-react";
import type { ColorState } from "@/types/schema";
import { explainWhy } from "@/lib/deepseek";
import ExplainPopover from "@/components/explain/ExplainPopover";

interface ColorExplainPanelProps {
  color: ColorState;
  storyContext?: string;
}

function buildQuestion(color: ColorState): string {
  return `请从专业电影色彩角度分析这套色彩参数的表达意图：风格「${color.selectedStyle || "未选择"}」，饱和度 ${color.saturation}/100，对比度 ${color.contrast}/100，颗粒 ${color.grain}/100。这种色彩处理如何强化故事情绪与视觉氛围？适合什么样的故事类型？`;
}

export default function ColorExplainPanel({
  color,
  storyContext,
}: ColorExplainPanelProps) {
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus("loading");
    setAnswer("");

    const timer = setTimeout(async () => {
      try {
        const result = await explainWhy(
          buildQuestion(color),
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
  }, [color, storyContext]);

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
          为什么这样调色
        </div>
        <p className="caption mt-1 text-[0.6rem] text-paper-500">
          参数变化后自动调 Brain 解释
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        <p className="caption mb-2 text-[0.55rem] text-paper-500">
          Current Color · 当前色彩
        </p>
        <div className="mb-5 space-y-1.5 font-mono text-[0.6rem] text-paper-400">
          <div className="flex justify-between">
            <span>风格</span>
            <span className="text-paper-200">
              {color.selectedStyle || "—"}
            </span>
          </div>
          <div className="flex justify-between">
            <span>饱和度</span>
            <span className="text-paper-200">{color.saturation}/100</span>
          </div>
          <div className="flex justify-between">
            <span>对比度</span>
            <span className="text-paper-200">{color.contrast}/100</span>
          </div>
          <div className="flex justify-between">
            <span>颗粒</span>
            <span className="text-paper-200">{color.grain}/100</span>
          </div>
        </div>

        <div className="border-l-2 border-paper-700 pl-4">
          {status === "loading" && (
            <div className="flex items-center gap-2 py-4 text-paper-400">
              <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
              <span className="text-xs">Brain 正在分析色彩组合...</span>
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

        {/* 单参数深入解释 */}
        <div className="mt-8 border-t border-ink-700 pt-5">
          <p className="caption mb-3 text-[0.55rem] text-paper-500">
            Parameter Explain · 单参数解释
          </p>
          <div className="space-y-2">
            {[
              {
                label: "饱和度",
                value: `${color.saturation}`,
                q: `为什么将饱和度设为 ${color.saturation}？这个数值如何影响画面的情绪表达？`,
              },
              {
                label: "对比度",
                value: `${color.contrast}`,
                q: `为什么将对比度设为 ${color.contrast}？这个数值如何影响画面的戏剧张力？`,
              },
              {
                label: "颗粒",
                value: `${color.grain}`,
                q: `为什么将颗粒设为 ${color.grain}？胶片颗粒如何增强或削弱画面的质感？`,
              },
              {
                label: "风格",
                value: color.selectedStyle || "—",
                q: `为什么选择「${color.selectedStyle || "未选择"}」这个色彩风格？它如何契合当前故事？`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between border border-ink-800 bg-ink-850 px-3 py-2"
              >
                <div className="flex-1 leading-tight">
                  <div className="text-[0.7rem] text-paper-200">
                    {item.label} · {item.value}
                  </div>
                </div>
                <ExplainPopover
                  question={item.q}
                  context={storyContext}
                  label="为什么"
                  align="right"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
