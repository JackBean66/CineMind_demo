// 摄影工作台：8 类参数滑块 + 黑白 Canvas 预览 + 防抖调 Brain 解释
import { useMemo } from "react";
import { Film, Sparkles } from "lucide-react";
import { useCreativeStore } from "@/store/useCreativeStore";
import type { CameraState } from "@/types/schema";
import CameraParamsPanel from "@/components/camera/CameraParamsPanel";
import CameraPreview from "@/components/camera/CameraPreview";
import CameraExplainPanel from "@/components/camera/CameraExplainPanel";

export default function CameraPage() {
  const {
    camera,
    composition,
    directorBrain,
    setCameraBrand,
    setLensBrand,
    setFocalLength,
    setDepthOfField,
    setShutter,
    setIso,
    setFilter,
    setFilm,
  } = useCreativeStore();

  // Brain 故事上下文
  const storyContext = useMemo(() => {
    if (!directorBrain.result) return undefined;
    const r = directorBrain.result;
    return `故事类型: ${r.storyUnderstanding.genre}\n主题: ${r.storyUnderstanding.theme}\n人物关系: ${r.storyUnderstanding.relationship}\n情绪: ${r.storyUnderstanding.emotion}\n节奏: ${r.storyUnderstanding.pacing}\n推荐表达: ${r.creativeIntent.expressions.join("、")}`;
  }, [directorBrain.result]);

  // 统一参数变化分发器
  const handleParamChange = (key: keyof CameraState, value: string | number) => {
    switch (key) {
      case "cameraBrand":
        setCameraBrand(value as CameraState["cameraBrand"]);
        break;
      case "lensBrand":
        setLensBrand(value as CameraState["lensBrand"]);
        break;
      case "focalLength":
        setFocalLength(value as CameraState["focalLength"]);
        break;
      case "depthOfField":
        setDepthOfField(value as CameraState["depthOfField"]);
        break;
      case "shutter":
        setShutter(String(value));
        break;
      case "iso":
        setIso(Number(value));
        break;
      case "filter":
        setFilter(String(value));
        break;
      case "film":
        setFilm(String(value));
        break;
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* 顶部工具栏 */}
      <header className="flex shrink-0 items-center justify-between border-b border-ink-700 bg-ink-900 px-8 py-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="caption text-[0.6rem] text-paper-500">
              03 / 06
            </span>
            <span className="h-px w-6 bg-paper-700" />
            <span className="caption text-[0.6rem] text-paper-500">
              Camera Workspace
            </span>
          </div>
          <h2 className="font-display mt-1 text-3xl font-semibold leading-none">
            摄影工作台
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 border border-ink-700 px-3 py-2 text-[0.65rem] text-paper-400">
            <Film size={11} strokeWidth={1.5} />
            <span className="hidden lg:inline">继承 Composition 元素</span>
          </div>
          <div className="flex items-center gap-1.5 border border-ink-700 px-3 py-2 text-[0.65rem] text-paper-400">
            <Sparkles size={11} strokeWidth={1.5} />
            <span className="hidden lg:inline">防抖 800ms 调 Brain</span>
          </div>
        </div>
      </header>

      {/* 主体三栏 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧：参数面板 */}
        <CameraParamsPanel camera={camera} onChange={handleParamChange} />

        {/* 中间：黑白预览 */}
        <div className="flex-1 overflow-hidden">
          <CameraPreview
            elements={composition.elements}
            aspectRatio={composition.aspectRatio}
            camera={camera}
          />
        </div>

        {/* 右侧：解释面板 */}
        <CameraExplainPanel camera={camera} storyContext={storyContext} />
      </div>
    </div>
  );
}
