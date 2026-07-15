// 导出工作台：完整方案 Markdown + 中英双语 Prompt + 即梦生图
import { useEffect, useMemo, useRef } from "react";
import { Layers, Sparkles } from "lucide-react";
import { useCreativeStore } from "@/store/useCreativeStore";
import {
  generatePlanMarkdown,
  generatePromptZh,
  generatePromptEn,
  type ExportContext,
} from "@/lib/export-utils";
import { generateImage, isJimengMockMode } from "@/lib/jimeng";
import { copyText } from "@/lib/clipboard";
import CreativePlanViewer from "@/components/export/CreativePlanViewer";
import ExportActionsPanel from "@/components/export/ExportActionsPanel";

export default function ExportPage() {
  const {
    directorBrain,
    composition,
    camera,
    lighting,
    color,
    exportData,
    setExportData,
  } = useCreativeStore();

  const abortRef = useRef<AbortController | null>(null);

  // 构建 ExportContext
  const ctx: ExportContext = useMemo(
    () => ({
      brain: directorBrain.result,
      composition,
      camera,
      lighting,
      color,
    }),
    [directorBrain.result, composition, camera, lighting, color],
  );

  // 自动生成 Markdown + Prompt
  const planMarkdown = useMemo(() => generatePlanMarkdown(ctx), [ctx]);
  const promptZh = useMemo(() => generatePromptZh(ctx), [ctx]);
  const promptEn = useMemo(() => generatePromptEn(ctx), [ctx]);

  // 同步到 store（供其他模块读取）
  useEffect(() => {
    setExportData({ planMarkdown, promptZh, promptEn });
  }, [planMarkdown, promptZh, promptEn, setExportData]);

  // 卸载时取消请求
  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  // 发送到即梦
  const handleSendToJimeng = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setExportData({
      jimengStatus: "generating",
      jimengImageUrl: null,
      jimengError: null,
    });

    try {
      // Mock 模式：仅复制 Prompt 到剪贴板
      if (isJimengMockMode()) {
        await copyText(`${promptZh}\n\n${promptEn}`);
        await new Promise((resolve) => setTimeout(resolve, 800));
        setExportData({
          jimengStatus: "done",
          jimengImageUrl: null,
        });
        return;
      }

      // 真实 API 调用：使用英文 Prompt（更通用）
      const result = await generateImage(
        promptEn,
        composition.aspectRatio,
        controller.signal,
      );
      setExportData({
        jimengStatus: "done",
        jimengImageUrl: result.url,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setExportData({
        jimengStatus: "error",
        jimengError:
          err instanceof Error ? err.message : "未知错误，请重试",
      });
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* 顶部工具栏 */}
      <header className="flex shrink-0 items-center justify-between border-b border-ink-700 bg-ink-900 px-8 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="caption text-[0.6rem] text-paper-500">
              06 / 06
            </span>
            <span className="h-px w-6 bg-paper-700" />
            <span className="caption text-[0.6rem] text-paper-500">
              Export · 导出
            </span>
          </div>
          <h2 className="font-display mt-1 text-3xl font-semibold leading-none">
            导出工作台
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 border border-ink-700 px-3 py-2 text-[0.65rem] text-paper-400">
            <Layers size={11} strokeWidth={1.5} />
            <span className="hidden lg:inline">汇总全部工作台</span>
          </div>
          <div className="flex items-center gap-1.5 border border-ink-700 px-3 py-2 text-[0.65rem] text-paper-400">
            <Sparkles size={11} strokeWidth={1.5} />
            <span className="hidden lg:inline">
              {isJimengMockMode() ? "Mock 模式" : "即梦 API 已就绪"}
            </span>
          </div>
        </div>
      </header>

      {/* 主体两栏 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧：完整方案 */}
        <CreativePlanViewer markdown={planMarkdown} />

        {/* 右侧：导出操作 */}
        <ExportActionsPanel
          promptZh={promptZh}
          promptEn={promptEn}
          jimengStatus={exportData.jimengStatus}
          jimengImageUrl={exportData.jimengImageUrl}
          jimengError={exportData.jimengError}
          onSendToJimeng={handleSendToJimeng}
        />
      </div>
    </div>
  );
}
