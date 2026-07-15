// 灯光工作台：4 光位 toggle + Canvas 光源计算 + 继承 Camera 预览
import { useMemo } from "react";
import { Layers, Sparkles } from "lucide-react";
import { useCreativeStore } from "@/store/useCreativeStore";
import LightingControls from "@/components/lighting/LightingControls";
import CameraPreview from "@/components/camera/CameraPreview";
import LightingExplainPanel from "@/components/lighting/LightingExplainPanel";

export default function LightingPage() {
  const {
    lighting,
    camera,
    composition,
    directorBrain,
    toggleLight,
  } = useCreativeStore();

  const storyContext = useMemo(() => {
    if (!directorBrain.result) return undefined;
    const r = directorBrain.result;
    return `故事类型: ${r.storyUnderstanding.genre}\n主题: ${r.storyUnderstanding.theme}\n人物关系: ${r.storyUnderstanding.relationship}\n情绪: ${r.storyUnderstanding.emotion}\n节奏: ${r.storyUnderstanding.pacing}\n推荐表达: ${r.creativeIntent.expressions.join("、")}`;
  }, [directorBrain.result]);

  return (
    <div className="flex h-full flex-col">
      {/* 顶部工具栏 */}
      <header className="flex shrink-0 items-center justify-between border-b border-ink-700 bg-ink-900 px-8 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="caption text-[0.6rem] text-paper-500">
              04 / 06
            </span>
            <span className="h-px w-6 bg-paper-700" />
            <span className="caption text-[0.6rem] text-paper-500">
              Lighting Workspace
            </span>
          </div>
          <h2 className="font-display mt-1 text-3xl font-semibold leading-none">
            灯光工作台
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 border border-ink-700 px-3 py-2 text-[0.65rem] text-paper-400">
            <Layers size={11} strokeWidth={1.5} />
            <span className="hidden lg:inline">继承 Camera 参数</span>
          </div>
          <div className="flex items-center gap-1.5 border border-ink-700 px-3 py-2 text-[0.65rem] text-paper-400">
            <Sparkles size={11} strokeWidth={1.5} />
            <span className="hidden lg:inline">防抖 800ms 调 Brain</span>
          </div>
        </div>
      </header>

      {/* 主体三栏 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧：光位控件 */}
        <LightingControls
          enabledLights={lighting.enabledLights}
          onToggle={toggleLight}
        />

        {/* 中间：黑白预览（继承 Camera） */}
        <div className="flex-1 overflow-hidden">
          <CameraPreview
            elements={composition.elements}
            aspectRatio={composition.aspectRatio}
            camera={camera}
            lighting={lighting}
            label={`${composition.aspectRatio} · ${camera.focalLength}mm · ${lighting.enabledLights.length} lights`}
          />
        </div>

        {/* 右侧：解释面板 */}
        <LightingExplainPanel
          enabledLights={lighting.enabledLights}
          storyContext={storyContext}
        />
      </div>
    </div>
  );
}
