import { useEffect, useRef, useState } from "react";
import { ArrowRight, RotateCcw, Sparkles, AlertCircle } from "lucide-react";
import { useCreativeStore, STORY_PRESETS } from "@/store/useCreativeStore";
import { analyzeStory, reAnalyze } from "@/lib/deepseek";
import { isMockMode } from "@/lib/mock";
import BrainThinking from "@/components/director-brain/BrainThinking";
import StoryUnderstandingCard from "@/components/director-brain/StoryUnderstandingCard";
import CreativeIntentCard from "@/components/director-brain/CreativeIntentCard";
import DirectorAnalysisCard from "@/components/director-brain/DirectorAnalysisCard";

export default function DirectorBrainPage() {
  const [story, setStory] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const directorBrain = useCreativeStore((s) => s.directorBrain);
  const setBrainInput = useCreativeStore((s) => s.setBrainInput);
  const resetBrainToIdle = useCreativeStore((s) => s.resetBrainToIdle);
  const startBrainThinking = useCreativeStore((s) => s.startBrainThinking);
  const appendBrainStream = useCreativeStore((s) => s.appendBrainStream);
  const setBrainResult = useCreativeStore((s) => s.setBrainResult);
  const setBrainError = useCreativeStore((s) => s.setBrainError);
  const patchStoryField = useCreativeStore((s) => s.patchStoryField);
  const patchExpression = useCreativeStore((s) => s.patchExpression);
  const clearBrainDirty = useCreativeStore((s) => s.clearBrainDirty);

  useEffect(() => () => abortRef.current?.abort(), []);

  const handleAnalyze = async () => {
    if (!story.trim()) return;
    setBrainInput(story);
    startBrainThinking();
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const result = await analyzeStory(
        story,
        appendBrainStream,
        controller.signal,
      );
      setBrainResult(result);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setBrainError(err instanceof Error ? err.message : "分析失败");
    }
  };

  const handleReAnalyze = async () => {
    if (!directorBrain.result) return;
    startBrainThinking();
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const result = await reAnalyze(
        directorBrain.result,
        story,
        appendBrainStream,
        controller.signal,
      );
      setBrainResult(result);
      clearBrainDirty();
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setBrainError(err instanceof Error ? err.message : "重新推理失败");
    }
  };

  const handlePreset = (presetStory: string) => {
    setStory(presetStory);
    setBrainInput(presetStory);
  };

  const handleReset = () => {
    abortRef.current?.abort();
    resetBrainToIdle();
    setStory("");
  };

  // ===== 思考中：全屏 BrainThinking =====
  if (directorBrain.status === "thinking") {
    return <BrainThinking rawStream={directorBrain.rawStream} />;
  }

  // ===== 错误 =====
  if (directorBrain.status === "error") {
    return (
      <div className="flex h-full flex-col items-center justify-center px-12">
        <AlertCircle size={32} strokeWidth={1} className="mb-6 text-paper-400" />
        <p className="font-display text-3xl font-medium">推理中断</p>
        <p className="mt-3 max-w-md text-center text-body text-paper-400">
          {directorBrain.error}
        </p>
        <button
          onClick={handleAnalyze}
          className="mt-8 bg-paper-50 px-6 py-3 text-sm text-ink-950 hover:bg-paper-100"
        >
          重新分析
        </button>
      </div>
    );
  }

  // ===== 分析完成：三张卡片 =====
  if (directorBrain.status === "done" && directorBrain.result) {
    const { result, isDirty } = directorBrain;
    const storyContext = `故事：${story}。故事类型：${result.storyUnderstanding.genre}，情绪：${result.storyUnderstanding.emotion}，主题：${result.storyUnderstanding.theme}`;

    return (
      <div className="flex h-full flex-col overflow-y-auto">
        <div className="mx-auto w-full max-w-4xl px-10 py-12">
          {/* 顶部栏 */}
          <div className="mb-10 flex items-end justify-between border-b border-ink-700 pb-6">
            <div>
              <div className="caption mb-2 text-paper-500">01 / 06 · Director Brain</div>
              <h1 className="font-display text-4xl font-semibold">创作决策</h1>
              <p className="mt-2 max-w-xl text-body text-paper-400">
                Brain 已完成专业创作推理。你可以直接编辑任何字段，修改后点击"重新推理"让 Brain 基于你的调整重新生成。
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isDirty && (
                <button
                  onClick={handleReAnalyze}
                  className="flex items-center gap-2 bg-paper-50 px-5 py-2.5 text-sm font-medium text-ink-950 hover:bg-paper-100"
                >
                  <Sparkles size={14} strokeWidth={1.5} />
                  重新推理
                </button>
              )}
              <button
                onClick={handleReset}
                className="flex items-center gap-2 border border-ink-600 px-5 py-2.5 text-sm text-paper-300 hover:border-paper-500 hover:text-paper-50"
              >
                <RotateCcw size={14} strokeWidth={1.5} />
                重新输入
              </button>
            </div>
          </div>

          {/* 三张卡片 */}
          <div className="space-y-6">
            <StoryUnderstandingCard
              data={result.storyUnderstanding}
              onPatch={patchStoryField}
              storyContext={storyContext}
            />
            <CreativeIntentCard
              expressions={result.creativeIntent.expressions}
              onPatch={patchExpression}
              storyContext={storyContext}
            />
            <DirectorAnalysisCard
              recommendations={result.directorAnalysis.recommendations}
              storyContext={storyContext}
            />
          </div>

          {/* 底部：Mock 模式提示 */}
          {isMockMode() && (
            <div className="mt-10 border-l-2 border-paper-600 pl-4">
              <p className="caption mb-1 text-paper-500">Mock 模式</p>
              <p className="text-body text-paper-400">
                当前使用预设数据分析（未配置 VITE_DEEPSEEK_API_KEY）。配置 .env
                后将接入真实 DeepSeek 流式推理。
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ===== 默认：故事输入界面 =====
  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-8 py-16">
        <div className="caption mb-4 text-paper-500">01 / 06</div>
        <h1 className="font-display text-6xl font-semibold leading-[1.05]">
          Director Brain
        </h1>
        <p className="caption mt-3 text-paper-400">
          专业创作推理引擎 · Professional Creative Reasoning
        </p>
        <p className="mt-8 max-w-xl text-body text-paper-300">
          输入你的故事创意——不是 Prompt。Director Brain
          会理解故事、人物、情绪，并完成专业创作决策。
        </p>

        <div className="mt-12">
          <textarea
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder="例如：一个律师与一个制毒犯在雨夜对峙..."
            className="min-h-[120px] w-full resize-none border border-ink-700 bg-ink-850 p-5 font-serif text-lg leading-relaxed text-paper-50 placeholder:text-paper-600 focus:border-paper-500"
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                handleAnalyze();
              }
            }}
          />
          <div className="mt-3 flex items-center justify-between">
            <span className="caption text-paper-600">⌘ + Enter 分析创意</span>
            <button
              onClick={handleAnalyze}
              disabled={!story.trim()}
              className="group flex items-center gap-2 bg-paper-50 px-6 py-3 text-sm font-medium text-ink-950 transition-colors hover:bg-paper-100 disabled:cursor-not-allowed disabled:bg-ink-700 disabled:text-paper-600"
            >
              <Sparkles size={15} strokeWidth={1.5} />
              分析创意
              <ArrowRight
                size={15}
                strokeWidth={1.5}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </button>
          </div>
        </div>

        <div className="mt-16">
          <p className="caption mb-4 text-paper-500">预设示例 · Presets</p>
          <div className="grid grid-cols-2 gap-3">
            {STORY_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handlePreset(preset.story)}
                className="group border border-ink-700 bg-ink-900 p-4 text-left transition-colors hover:border-paper-500 hover:bg-ink-850"
              >
                <p className="font-display text-xl font-medium text-paper-50">
                  {preset.title}
                </p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-paper-400">
                  {preset.story}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
