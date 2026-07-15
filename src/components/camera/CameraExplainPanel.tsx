// Camera 实时解释面板：参数变化后防抖 800ms 调 Brain 解释当前组合
import { useEffect, useRef, useState } from "react";
import { Brain, Loader2, AlertCircle } from "lucide-react";
import type { CameraState } from "@/types/schema";
import { CAMERA_PARAMS } from "@/lib/camera-params";
import { explainWhy } from "@/lib/deepseek";
import ExplainPopover from "@/components/explain/ExplainPopover";

interface CameraExplainPanelProps {
  camera: CameraState;
  storyContext?: string;
}

// 根据当前 camera 状态生成解释问题
function buildQuestion(camera: CameraState): string {
  return `请从专业电影摄影角度分析这套参数组合的考量和表达意图：机身 ${camera.cameraBrand}，镜头 ${camera.lensBrand}，焦段 ${camera.focalLength}mm，景深 ${camera.depthOfField === "shallow" ? "浅景深" : camera.depthOfField === "medium" ? "中景深" : "深景深"}，快门 ${camera.shutter}，ISO ${camera.iso}，滤镜 ${camera.filter}，胶片 ${camera.film}。请重点解释这套组合适合什么样的故事情绪与视觉表达。`;
}

export default function CameraExplainPanel({
  camera,
  storyContext,
}: CameraExplainPanelProps) {
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );
  const abortRef = useRef<AbortController | null>(null);

  // 防抖 800ms 调 Brain
  useEffect(() => {
    // 清除上一次
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus("loading");
    setAnswer("");

    const timer = setTimeout(async () => {
      try {
        const result = await explainWhy(
          buildQuestion(camera),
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
  }, [camera, storyContext]);

  // 参数摘要
  const summary = CAMERA_PARAMS.map((p) => {
    const opt = p.options.find((o) => o.value === camera[p.key]);
    return `${p.label}: ${opt?.label ?? camera[p.key]}`;
  }).join("  ·  ");

  return (
    <div className="flex h-full w-96 shrink-0 flex-col border-l border-ink-700 bg-ink-900">
      {/* 顶部 */}
      <div className="border-b border-ink-700 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Brain size={14} strokeWidth={1.5} className="text-paper-400" />
          <span className="caption text-[0.6rem] text-paper-400">
            Creative Explain · 专业解释
          </span>
        </div>
        <div className="font-display text-2xl font-semibold leading-tight">
          为什么这样选择
        </div>
        <p className="caption mt-1 text-[0.6rem] text-paper-500">
          参数变化后自动调 Brain 解释
        </p>
      </div>

      {/* 实时解释 */}
      <div className="flex-1 overflow-y-auto p-5">
        <p className="caption mb-2 text-[0.55rem] text-paper-500">
          Current Setup · 当前组合
        </p>
        <p className="mb-5 font-mono text-[0.6rem] leading-relaxed text-paper-400">
          {summary}
        </p>

        <div className="border-l-2 border-paper-700 pl-4">
          {status === "loading" && (
            <div className="flex items-center gap-2 py-4 text-paper-400">
              <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
              <span className="text-xs">Brain 正在分析参数组合...</span>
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
            {CAMERA_PARAMS.map((p) => {
              const opt = p.options.find((o) => o.value === camera[p.key]);
              return (
                <div
                  key={p.key}
                  className="flex items-center justify-between border border-ink-800 bg-ink-850 px-3 py-2"
                >
                  <div className="leading-tight">
                    <div className="text-[0.7rem] text-paper-200">
                      {p.label} · {opt?.label ?? camera[p.key]}
                    </div>
                    <div className="caption mt-0.5 text-[0.5rem] text-paper-600">
                      {p.labelEn}
                    </div>
                  </div>
                  <ExplainPopover
                    question={`为什么选择 ${p.label}「${opt?.label ?? camera[p.key]}」？请从专业电影摄影角度分析这个选择对画面、叙事和情绪的影响。`}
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
