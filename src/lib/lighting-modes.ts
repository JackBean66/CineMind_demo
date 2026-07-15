// 光位元数据：4 种光位 + 中文标签 + 表达效果 + 适用场景
import type { LightPosition } from "@/types/schema";

export interface LightingModeMeta {
  id: LightPosition;
  label: string;
  labelEn: string;
  expression: string; // 表达效果
  description: string; // 详细说明
  // 光位图标（用 SVG 路径表示光源方向）
  iconAngle: number; // 光源方向角度（0=正前方，180=正后方）
}

export const LIGHTING_MODES: LightingModeMeta[] = [
  {
    id: "front",
    label: "顺光",
    labelEn: "Front Light",
    expression: "清晰 · 平实",
    description:
      "主光源从相机方向照射主体，正面均匀照亮，色彩还原准确。适合纪实、广告、对话场景，但缺乏立体感",
    iconAngle: 0,
  },
  {
    id: "back",
    label: "逆光",
    labelEn: "Back Light",
    expression: "神秘 · 勾边",
    description:
      "光源在主体后方，正面陷入阴影，边缘形成光晕轮廓。强化神秘感、身份的不确定性，常用于悬念与对峙场景",
    iconAngle: 180,
  },
  {
    id: "side",
    label: "侧光",
    labelEn: "Side Light",
    expression: "立体 · 质感",
    description:
      "光源从侧面照射，明暗对比强烈，强调人物立体感与表面质感。适合塑造性格、表达内心冲突",
    iconAngle: 90,
  },
  {
    id: "rim",
    label: "轮廓光",
    labelEn: "Rim Light",
    expression: "分离 · 高级",
    description:
      "从背后斜射的高位光，在主体边缘形成细亮线，将主体从背景中分离。专业商业片与高级感构图的常用技法",
    iconAngle: 135,
  },
];
