// Camera 参数面板：列出 8 类参数滑块
import { Sliders } from "lucide-react";
import type { CameraState } from "@/types/schema";
import { CAMERA_PARAMS } from "@/lib/camera-params";
import CameraControl from "./CameraControl";

interface CameraParamsPanelProps {
  camera: CameraState;
  onChange: (key: keyof CameraState, value: string | number) => void;
}

export default function CameraParamsPanel({
  camera,
  onChange,
}: CameraParamsPanelProps) {
  return (
    <div className="flex h-full w-80 shrink-0 flex-col border-r border-ink-700 bg-ink-900">
      <div className="border-b border-ink-700 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Sliders size={14} strokeWidth={1.5} className="text-paper-400" />
          <span className="caption text-[0.6rem] text-paper-400">
            Camera Controls · 摄影参数
          </span>
        </div>
        <div className="font-display text-2xl font-semibold leading-tight">
          机身 · 镜头 · 胶片
        </div>
        <p className="caption mt-1 text-[0.6rem] text-paper-500">
          8 类专业参数 · 实时联动预览
        </p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {CAMERA_PARAMS.map((param) => {
          const currentValue = camera[param.key];
          return (
            <CameraControl
              key={param.key}
              label={param.label}
              labelEn={param.labelEn}
              options={param.options}
              value={currentValue}
              unit={param.unit}
              onChange={(v) => onChange(param.key, v)}
            />
          );
        })}
      </div>

      <div className="border-t border-ink-700 p-4">
        <p className="caption text-[0.55rem] leading-relaxed text-paper-600">
          参数变化将实时刷新预览图。
          <br />
          点击右侧「为什么」可让 Brain 解释每次选择。
        </p>
      </div>
    </div>
  );
}
