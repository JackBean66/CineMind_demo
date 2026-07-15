// 构图工作台：可交互画布 + 实时构图语义分析
import { useEffect, useMemo, useState } from "react";
import { Sparkles, RotateCcw } from "lucide-react";
import { useCreativeStore } from "@/store/useCreativeStore";
import {
  detectComposition,
  generateBrainElements,
} from "@/lib/composition-detect";
import type { CompositionElement } from "@/types/schema";
import ElementPalette from "@/components/composition/ElementPalette";
import AspectRatioPicker from "@/components/composition/AspectRatioPicker";
import CompositionModePicker from "@/components/composition/CompositionModePicker";
import CanvasStage from "@/components/composition/CanvasStage";
import CompositionAnalysisPanel from "@/components/composition/CompositionAnalysisPanel";

export default function CompositionPage() {
  const {
    composition,
    directorBrain,
    setAspectRatio,
    addElement,
    removeElement,
    updateElement,
    setSelectedMode,
    setElements,
    setCompositionAnalysis,
  } = useCreativeStore();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hasAutoInitialized, setHasAutoInitialized] = useState(false);

  // Brain 故事上下文（用于 ExplainPopover）
  const storyContext = useMemo(() => {
    if (!directorBrain.result) return undefined;
    const r = directorBrain.result;
    return `故事类型: ${r.storyUnderstanding.genre}\n主题: ${r.storyUnderstanding.theme}\n人物关系: ${r.storyUnderstanding.relationship}\n情绪: ${r.storyUnderstanding.emotion}\n节奏: ${r.storyUnderstanding.pacing}\n推荐表达: ${r.creativeIntent.expressions.join("、")}`;
  }, [directorBrain.result]);

  // 自动预置元素：用户进入页面且画布为空 + Brain 已完成分析时
  useEffect(() => {
    if (hasAutoInitialized) return;
    if (composition.elements.length === 0 && directorBrain.result) {
      const r = directorBrain.result;
      const presets = generateBrainElements(
        r.storyUnderstanding.emotion,
        r.creativeIntent.expressions,
      );
      setElements(presets);
      setHasAutoInitialized(true);
    }
    // 即使没有 Brain 结果也标记已初始化（不再尝试）
    if (!directorBrain.result) {
      setHasAutoInitialized(true);
    }
  }, [hasAutoInitialized, composition.elements.length, directorBrain.result, setElements]);

  // 元素 / 模式变化时自动重新分析
  useEffect(() => {
    if (composition.elements.length === 0) {
      setCompositionAnalysis(null);
      return;
    }
    const analysis = detectComposition(
      composition.elements,
      composition.selectedMode,
    );
    setCompositionAnalysis(analysis);
  }, [
    composition.elements,
    composition.selectedMode,
    setCompositionAnalysis,
  ]);

  // 添加元素：放在画布中央偏随机位置
  const handleAdd = (type: CompositionElement["type"]) => {
    const newEl: CompositionElement = {
      id: `el-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      x: 0.5 + (Math.random() - 0.5) * 0.1,
      y: 0.5 + (Math.random() - 0.5) * 0.1,
      size: 0.1,
    };
    addElement(newEl);
    setSelectedId(newEl.id);
  };

  // 拖拽结束：更新元素相对坐标
  const handleDragEnd = (id: string, x: number, y: number) => {
    updateElement(id, { x, y });
  };

  // 清空画布
  const handleClear = () => {
    setElements([]);
    setSelectedId(null);
  };

  // 重置为 Brain 预置布局
  const handleResetToBrain = () => {
    if (!directorBrain.result) return;
    const r = directorBrain.result;
    const presets = generateBrainElements(
      r.storyUnderstanding.emotion,
      r.creativeIntent.expressions,
    );
    setElements(presets);
    setSelectedId(null);
  };

  return (
    <div className="flex h-full flex-col">
      {/* 顶部工具栏 */}
      <header className="flex shrink-0 flex-col gap-3 border-b border-ink-700 bg-ink-900 px-8 py-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="caption text-[0.6rem] text-paper-500">
                02 / 06
              </span>
              <span className="h-px w-6 bg-paper-700" />
              <span className="caption text-[0.6rem] text-paper-500">
                Composition Workspace
              </span>
            </div>
            <h2 className="font-display mt-1 text-3xl font-semibold leading-none">
              构图工作台
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {directorBrain.result && (
              <button
                onClick={handleResetToBrain}
                className="flex items-center gap-1.5 border border-ink-700 px-3 py-2 text-[0.65rem] text-paper-400 transition-colors hover:border-paper-300 hover:text-paper-100"
              >
                <RotateCcw size={11} strokeWidth={1.5} />
                重置为 Brain 预置
              </button>
            )}
            <div className="flex items-center gap-1.5 border border-ink-700 px-3 py-2 text-[0.65rem] text-paper-400">
              <Sparkles size={11} strokeWidth={1.5} />
              <span>实时识别</span>
            </div>
          </div>
        </div>

        {/* 工具栏 */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-ink-700 pt-3">
          <AspectRatioPicker
            value={composition.aspectRatio}
            onChange={setAspectRatio}
          />
          <div className="h-5 w-px bg-ink-700" />
          <CompositionModePicker
            value={composition.selectedMode}
            onChange={setSelectedMode}
          />
        </div>
      </header>

      {/* 主体三栏 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧：元素库 */}
        <ElementPalette
          elements={composition.elements}
          selectedId={selectedId}
          onAdd={handleAdd}
          onSelect={setSelectedId}
          onRemove={(id) => {
            removeElement(id);
            if (selectedId === id) setSelectedId(null);
          }}
          onClear={handleClear}
        />

        {/* 中间：画布 */}
        <div className="flex-1 overflow-hidden">
          <CanvasStage
            aspectRatio={composition.aspectRatio}
            selectedMode={composition.selectedMode}
            elements={composition.elements}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onDragEnd={handleDragEnd}
          />
        </div>

        {/* 右侧：分析面板 */}
        <CompositionAnalysisPanel
          selectedMode={composition.selectedMode}
          analysis={composition.currentAnalysis}
          elementCount={composition.elements.length}
          storyContext={storyContext}
        />
      </div>
    </div>
  );
}
