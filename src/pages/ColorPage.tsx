// 色彩工作台：Brain 推荐风格 + 3 滑块 + 彩色预览（继承 Camera + Lighting）
import { useEffect, useMemo, useRef, useState } from "react";
import { Layers, Sparkles } from "lucide-react";
import { useCreativeStore } from "@/store/useCreativeStore";
import { generateColorStyles } from "@/lib/deepseek";
import ColorControls from "@/components/color/ColorControls";
import CameraPreview from "@/components/camera/CameraPreview";
import ColorExplainPanel from "@/components/color/ColorExplainPanel";

export default function ColorPage() {
  const {
    color,
    camera,
    lighting,
    composition,
    directorBrain,
    setRecommendedStyles,
    setSelectedStyle,
    setSaturation,
    setContrast,
    setGrain,
  } = useCreativeStore();

  const [isLoadingStyles, setIsLoadingStyles] = useState(false);
  const hasFetchedRef = useRef(false);

  // Brain 故事上下文
  const storyContext = useMemo(() => {
    if (!directorBrain.result) return undefined;
    const r = directorBrain.result;
    return `故事类型: ${r.storyUnderstanding.genre}\n主题: ${r.storyUnderstanding.theme}\n人物关系: ${r.storyUnderstanding.relationship}\n情绪: ${r.storyUnderstanding.emotion}\n节奏: ${r.storyUnderstanding.pacing}\n推荐表达: ${r.creativeIntent.expressions.join("、")}`;
  }, [directorBrain.result]);

  // 首次进入且 Brain 已完成时，自动生成风格推荐
  useEffect(() => {
    if (hasFetchedRef.current) return;
    if (!storyContext) return;
    if (color.recommendedStyles.length > 0) {
      hasFetchedRef.current = true;
      return;
    }
    hasFetchedRef.current = true;
    void fetchStyles(storyContext);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyContext, color.recommendedStyles.length]);

  const fetchStyles = async (ctx: string) => {
    setIsLoadingStyles(true);
    try {
      const styles = await generateColorStyles(ctx);
      setRecommendedStyles(styles);
      // 自动选中第一个
      if (styles.length > 0 && !color.selectedStyle) {
        setSelectedStyle(styles[0]);
      }
    } catch (err) {
      console.error("生成色彩风格失败:", err);
    } finally {
      setIsLoadingStyles(false);
    }
  };

  const handleRefreshStyles = () => {
    if (storyContext) {
      hasFetchedRef.current = true;
      void fetchStyles(storyContext);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* 顶部工具栏 */}
      <header className="flex shrink-0 items-center justify-between border-b border-ink-700 bg-ink-900 px-8 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="caption text-[0.6rem] text-paper-500">
              05 / 06
            </span>
            <span className="h-px w-6 bg-paper-700" />
            <span className="caption text-[0.6rem] text-paper-500">
              Color Workspace
            </span>
          </div>
          <h2 className="font-display mt-1 text-3xl font-semibold leading-none">
            色彩工作台
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 border border-ink-700 px-3 py-2 text-[0.65rem] text-paper-400">
            <Layers size={11} strokeWidth={1.5} />
            <span className="hidden lg:inline">继承 Camera + Lighting</span>
          </div>
          <div className="flex items-center gap-1.5 border border-ink-700 px-3 py-2 text-[0.65rem] text-paper-400">
            <Sparkles size={11} strokeWidth={1.5} />
            <span className="hidden lg:inline">Brain 自由生成风格</span>
          </div>
        </div>
      </header>

      {/* 主体三栏 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧：色彩控件 */}
        <ColorControls
          recommendedStyles={color.recommendedStyles}
          selectedStyle={color.selectedStyle}
          saturation={color.saturation}
          contrast={color.contrast}
          grain={color.grain}
          isLoadingStyles={isLoadingStyles}
          onSelectStyle={setSelectedStyle}
          onRefreshStyles={handleRefreshStyles}
          onSaturationChange={setSaturation}
          onContrastChange={setContrast}
          onGrainChange={setGrain}
        />

        {/* 中间：彩色预览 */}
        <div className="flex-1 overflow-hidden">
          <CameraPreview
            elements={composition.elements}
            aspectRatio={composition.aspectRatio}
            camera={camera}
            lighting={lighting}
            color={color}
            enableColor
            label={`${composition.aspectRatio} · ${color.selectedStyle || "未选风格"}`}
          />
        </div>

        {/* 右侧：解释面板 */}
        <ColorExplainPanel color={color} storyContext={storyContext} />
      </div>
    </div>
  );
}
