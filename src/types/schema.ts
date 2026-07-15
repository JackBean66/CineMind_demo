// CineMind 创作方案类型定义
// 所有工作台共享的创作上下文类型

// ===== Director Brain =====
export interface StoryUnderstanding {
  genre: string; // 故事类型，如"犯罪"
  theme: string; // 主题，如"正义与欲望"
  relationship: string; // 人物关系，如"对立"
  emotion: string; // 情绪，如"压迫"
  pacing: string; // 节奏，如"慢节奏"
}

export interface CreativeIntent {
  expressions: string[]; // 推荐表达，如["压抑","孤独","危险","悬念"]
}

export interface DirectorRecommendation {
  technique: string; // 推荐技法，如"低机位"
  reason: string; // 为什么，如"增强人物压迫感"
}

export interface DirectorAnalysis {
  recommendations: DirectorRecommendation[];
}

export interface DirectorBrainResult {
  storyUnderstanding: StoryUnderstanding;
  creativeIntent: CreativeIntent;
  directorAnalysis: DirectorAnalysis;
}

export type BrainStatus = "idle" | "thinking" | "done" | "error";

export interface DirectorBrainState {
  input: string;
  status: BrainStatus;
  rawStream: string; // 流式 token 累积
  result: DirectorBrainResult | null;
  error: string | null;
  isDirty: boolean; // 用户修改过字段后为 true
}

// ===== Composition =====
export type CompositionMode =
  | "center" // 中心构图
  | "rule-of-thirds" // 三分法
  | "golden-ratio" // 黄金分割
  | "negative-space" // 负空间
  | "frame" // 框架构图
  | "leading-lines" // 引导线
  | "symmetry" // 对称
  | "diagonal" // 对角线
  | "visual-weight"; // 视觉重心

export type AspectRatio = "16:9" | "4:3" | "1:1" | "9:16";

export type ElementType = "person" | "building" | "tree" | "sun" | "rock" | "door";

export interface CompositionElement {
  id: string;
  type: ElementType;
  x: number; // 0-1 相对坐标
  y: number; // 0-1 相对坐标
  size: number; // 相对尺寸 0.05-0.3
}

export interface CompositionAnalysis {
  detectedType: CompositionMode; // 实际识别出的构图类型
  expression: string; // 该构图表达的情感
  matchScore: number; // 与用户选择模式 selectedMode 的匹配度 0-100
  suggestion?: string; // 调整建议（若不匹配）
}

// 元素预设：可拖入画布的几何元素
export interface ElementPreset {
  type: ElementType;
  label: string;
  labelEn: string;
  defaultSize: number; // 默认相对尺寸 0.05-0.3
}

export interface CompositionState {
  aspectRatio: AspectRatio;
  elements: CompositionElement[];
  selectedMode: CompositionMode;
  currentAnalysis: CompositionAnalysis | null;
}

// ===== Camera =====
export type CameraBrand = "ARRI" | "Sony" | "RED" | "Blackmagic";
export type LensBrand = "Cooke" | "Zeiss" | "Leica" | "Canon";
export type FocalLength = 24 | 35 | 50 | 85 | 135;
export type DepthOfField = "shallow" | "medium" | "deep";

export interface CameraState {
  cameraBrand: CameraBrand;
  lensBrand: LensBrand;
  focalLength: FocalLength;
  depthOfField: DepthOfField;
  shutter: string; // 如 "1/50"
  iso: number;
  filter: string;
  film: string;
}

// ===== Lighting =====
export type LightPosition = "front" | "back" | "side" | "rim";

export interface LightingState {
  enabledLights: LightPosition[];
}

// ===== Color =====
export interface ColorState {
  recommendedStyles: string[]; // Brain 推荐的风格
  selectedStyle: string;
  saturation: number; // 0-100
  contrast: number; // 0-100
  grain: number; // 0-100
}

// ===== Export =====
export interface ExportData {
  planMarkdown: string;
  promptZh: string;
  promptEn: string;
  jimengImageUrl: string | null;
  jimengStatus: "idle" | "generating" | "done" | "error";
  jimengError: string | null;
}

// ===== 预设故事示例 =====
export interface StoryPreset {
  id: string;
  title: string;
  story: string;
}
