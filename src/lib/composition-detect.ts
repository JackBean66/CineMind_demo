// 构图识别引擎：纯前端几何算法
// 输入元素布局 + 画布比例，输出当前最匹配的构图类型与情感表达
import type {
  AspectRatio,
  CompositionElement,
  CompositionMode,
  CompositionAnalysis,
  ElementPreset,
} from "@/types/schema";

// ===== 构图模式元数据（中文标签 + 英文 + 表达情感 + 辅助说明）=====
export interface CompositionModeMeta {
  id: CompositionMode;
  label: string;
  labelEn: string;
  expression: string; // 该构图表达的情感
  description: string; // 该构图的简要说明
}

export const COMPOSITION_MODES: CompositionModeMeta[] = [
  {
    id: "center",
    label: "中心构图",
    labelEn: "Center",
    expression: "稳定 · 庄严",
    description: "主体位于画面中心，强化视觉重量与权威感",
  },
  {
    id: "rule-of-thirds",
    label: "三分法",
    labelEn: "Rule of Thirds",
    expression: "平衡 · 自然",
    description: "主体落在三分线交点，自然不呆板",
  },
  {
    id: "golden-ratio",
    label: "黄金分割",
    labelEn: "Golden Ratio",
    expression: "和谐 · 美感",
    description: "黄金比例 0.618，呈现天然的审美和谐",
  },
  {
    id: "negative-space",
    label: "负空间",
    labelEn: "Negative Space",
    expression: "孤独 · 迷茫",
    description: "主体偏居一隅，留白表达情绪张力",
  },
  {
    id: "frame",
    label: "框架构图",
    labelEn: "Frame",
    expression: "聚焦 · 引导",
    description: "四周元素形成画框，引导视线聚焦主体",
  },
  {
    id: "leading-lines",
    label: "引导线",
    labelEn: "Leading Lines",
    expression: "深度 · 流动",
    description: "元素呈线状延伸，引导视线深入画面",
  },
  {
    id: "symmetry",
    label: "对称",
    labelEn: "Symmetry",
    expression: "仪式 · 庄重",
    description: "左右或上下镜像，强化仪式与秩序感",
  },
  {
    id: "diagonal",
    label: "对角线",
    labelEn: "Diagonal",
    expression: "动态 · 张力",
    description: "主体沿对角线分布，制造动态与冲突",
  },
  {
    id: "visual-weight",
    label: "视觉重心",
    labelEn: "Visual Weight",
    expression: "重点 · 吸引",
    description: "最大元素锚定视觉焦点，其余元素呼应",
  },
];

// ===== 元素预设：可拖入画布的几何元素 =====
export const ELEMENT_PRESETS: ElementPreset[] = [
  { type: "person", label: "人物", labelEn: "Person", defaultSize: 0.08 },
  { type: "building", label: "建筑", labelEn: "Building", defaultSize: 0.16 },
  { type: "tree", label: "树", labelEn: "Tree", defaultSize: 0.1 },
  { type: "sun", label: "太阳", labelEn: "Sun", defaultSize: 0.06 },
  { type: "rock", label: "岩石", labelEn: "Rock", defaultSize: 0.07 },
  { type: "door", label: "门", labelEn: "Door", defaultSize: 0.12 },
];

// ===== 画布比例元数据 =====
export const ASPECT_RATIOS: Array<{
  id: AspectRatio;
  label: string;
  w: number;
  h: number;
}> = [
  { id: "16:9", label: "16 : 9", w: 16, h: 9 },
  { id: "4:3", label: "4 : 3", w: 4, h: 3 },
  { id: "1:1", label: "1 : 1", w: 1, h: 1 },
  { id: "9:16", label: "9 : 16", w: 9, h: 16 },
];

// ===== 参考线生成（每种构图模式的辅助参考线）=====
export interface GuideLine {
  points: number[]; // [x1, y1, x2, y2]，相对坐标 0-1
  type: "solid" | "dashed";
}

export function getGuideLines(mode: CompositionMode): GuideLine[] {
  switch (mode) {
    case "center":
      return [
        { points: [0.5, 0, 0.5, 1], type: "dashed" },
        { points: [0, 0.5, 1, 0.5], type: "dashed" },
      ];
    case "rule-of-thirds":
      return [
        { points: [1 / 3, 0, 1 / 3, 1], type: "dashed" },
        { points: [2 / 3, 0, 2 / 3, 1], type: "dashed" },
        { points: [0, 1 / 3, 1, 1 / 3], type: "dashed" },
        { points: [0, 2 / 3, 1, 2 / 3], type: "dashed" },
      ];
    case "golden-ratio":
      return [
        { points: [0.382, 0, 0.382, 1], type: "dashed" },
        { points: [0.618, 0, 0.618, 1], type: "dashed" },
        { points: [0, 0.382, 1, 0.382], type: "dashed" },
        { points: [0, 0.618, 1, 0.618], type: "dashed" },
      ];
    case "negative-space":
      return [
        { points: [0.25, 0, 0.25, 1], type: "dashed" },
        { points: [0.75, 0, 0.75, 1], type: "dashed" },
      ];
    case "frame":
      return [
        { points: [0.1, 0.1, 0.9, 0.1], type: "solid" },
        { points: [0.9, 0.1, 0.9, 0.9], type: "solid" },
        { points: [0.9, 0.9, 0.1, 0.9], type: "solid" },
        { points: [0.1, 0.9, 0.1, 0.1], type: "solid" },
      ];
    case "leading-lines":
      return [
        { points: [0, 1, 0.5, 0.5], type: "solid" },
        { points: [1, 1, 0.5, 0.5], type: "solid" },
        { points: [0, 0.8, 0.5, 0.5], type: "dashed" },
        { points: [1, 0.8, 0.5, 0.5], type: "dashed" },
      ];
    case "symmetry":
      return [{ points: [0.5, 0, 0.5, 1], type: "dashed" }];
    case "diagonal":
      return [
        { points: [0, 0, 1, 1], type: "dashed" },
        { points: [0, 1, 1, 0], type: "dashed" },
      ];
    case "visual-weight":
      return [{ points: [0.5, 0.5, 0.5, 0.5], type: "solid" }];
    default:
      return [];
  }
}

// ===== 几何辅助函数 =====
function distance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.hypot(x1 - x2, y1 - y2);
}

function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function variance(values: number[]): number {
  if (values.length === 0) return 0;
  const m = mean(values);
  return mean(values.map((v) => (v - m) ** 2));
}

// 检查元素是否接近一组目标点中的任意一个
function minDistanceToTargets(
  x: number,
  y: number,
  targets: Array<[number, number]>,
): number {
  return Math.min(...targets.map(([tx, ty]) => distance(x, y, tx, ty)));
}

// ===== 单模式匹配度计算（0-1）=====
function scoreMode(
  mode: CompositionMode,
  elements: CompositionElement[],
): number {
  if (elements.length === 0) return 0;

  switch (mode) {
    case "center": {
      // 所有元素距中心 < 0.2 视为中心构图
      const scores = elements.map((e) =>
        Math.max(0, 1 - distance(e.x, e.y, 0.5, 0.5) / 0.3),
      );
      return mean(scores);
    }
    case "rule-of-thirds": {
      const targets: Array<[number, number]> = [
        [1 / 3, 1 / 3],
        [2 / 3, 1 / 3],
        [1 / 3, 2 / 3],
        [2 / 3, 2 / 3],
      ];
      const scores = elements.map((e) => {
        const d = minDistanceToTargets(e.x, e.y, targets);
        return Math.max(0, 1 - d / 0.2);
      });
      return mean(scores);
    }
    case "golden-ratio": {
      const targets: Array<[number, number]> = [
        [0.382, 0.382],
        [0.618, 0.382],
        [0.382, 0.618],
        [0.618, 0.618],
      ];
      const scores = elements.map((e) => {
        const d = minDistanceToTargets(e.x, e.y, targets);
        return Math.max(0, 1 - d / 0.2);
      });
      return mean(scores);
    }
    case "negative-space": {
      // 元素聚集在画面某一侧（左/右/上/下），其余区域留白
      const xs = elements.map((e) => e.x);
      const ys = elements.map((e) => e.y);
      const xSpread = Math.max(...xs) - Math.min(...xs);
      const ySpread = Math.max(...ys) - Math.min(...ys);
      const xMean = mean(xs);
      const yMean = mean(ys);
      // 元素聚集在左/右：xMean 偏向 0 或 1，且水平 spread 小
      const sideScoreX = Math.max(xMean, 1 - xMean) - 0.5; // 0~0.5
      const sideScoreY = Math.max(yMean, 1 - yMean) - 0.5;
      // 至少有一个维度聚集
      const sideScore = Math.max(sideScoreX, sideScoreY) * 2; // 0~1
      // spread 越小越聚集
      const spreadPenalty = Math.min(xSpread, ySpread) / 0.5;
      return Math.max(0, sideScore - spreadPenalty * 0.3);
    }
    case "frame": {
      // 四周有元素，中间留空
      if (elements.length < 4) return 0;
      const onEdge = elements.filter(
        (e) =>
          e.x < 0.2 || e.x > 0.8 || e.y < 0.2 || e.y > 0.8,
      ).length;
      const centerEmpty = elements.filter(
        (e) => e.x > 0.3 && e.x < 0.7 && e.y > 0.3 && e.y < 0.7,
      ).length;
      return Math.max(
        0,
        (onEdge / elements.length) - centerEmpty / elements.length * 0.5,
      );
    }
    case "leading-lines": {
      // 元素呈线状排列（线性拟合度高）
      if (elements.length < 2) return 0;
      const xs = elements.map((e) => e.x);
      const ys = elements.map((e) => e.y);
      const xVar = variance(xs);
      const yVar = variance(ys);
      // 一个方向方差大（线状延伸），另一个方向方差小
      const linearity = Math.abs(xVar - yVar) / Math.max(xVar + yVar, 0.01);
      return linearity;
    }
    case "symmetry": {
      // 左右对称：元素关于 x=0.5 镜像
      if (elements.length < 2) return 0;
      const sorted = [...elements].sort((a, b) => a.x - b.x);
      let symScore = 0;
      const pairs = Math.floor(sorted.length / 2);
      for (let i = 0; i < pairs; i++) {
        const left = sorted[i];
        const right = sorted[sorted.length - 1 - i];
        const xMirror = 1 - Math.abs(left.x + right.x - 1);
        const yMatch = 1 - Math.abs(left.y - right.y);
        symScore += xMirror * yMatch;
      }
      return symScore / pairs;
    }
    case "diagonal": {
      // 元素沿对角线分布（主对角线或反对角线）
      if (elements.length === 0) return 0;
      const mainDiag = elements.map((e) => {
        const d = Math.abs(e.x - e.y);
        return Math.max(0, 1 - d / 0.25);
      });
      const antiDiag = elements.map((e) => {
        const d = Math.abs(e.x + e.y - 1);
        return Math.max(0, 1 - d / 0.25);
      });
      const mainScore = mean(mainDiag);
      const antiScore = mean(antiDiag);
      return Math.max(mainScore, antiScore);
    }
    case "visual-weight": {
      // 最大元素作为视觉重心
      if (elements.length === 0) return 0;
      const maxSize = Math.max(...elements.map((e) => e.size));
      const biggest = elements.find((e) => e.size === maxSize);
      if (!biggest) return 0;
      // 最大元素占比越高，视觉重心越明显
      const ratio = biggest.size / maxSize;
      // 至少有 1 个其他元素呼应
      const hasEcho = elements.length > 1;
      return ratio * (hasEcho ? 1 : 0.5);
    }
    default:
      return 0;
  }
}

// ===== 主入口：识别当前元素布局最匹配的构图 =====
export function detectComposition(
  elements: CompositionElement[],
  selectedMode: CompositionMode,
): CompositionAnalysis {
  if (elements.length === 0) {
    return {
      detectedType: selectedMode,
      expression: COMPOSITION_MODES.find((m) => m.id === selectedMode)
        ?.expression ?? "",
      matchScore: 0,
      suggestion: "请先从左侧面板添加元素到画布",
    };
  }

  // 计算所有模式的得分
  const scores = COMPOSITION_MODES.map((m) => ({
    mode: m.id,
    score: scoreMode(m.id, elements),
  }));
  scores.sort((a, b) => b.score - a.score);

  const best = scores[0];
  const selectedScore = scores.find((s) => s.mode === selectedMode)?.score ?? 0;
  const bestMeta = COMPOSITION_MODES.find((m) => m.id === best.mode)!;

  // 匹配度：所选模式与最高分模式的相对差距
  const matchScore = Math.round(selectedScore * 100);

  // 当所选模式不是最高分模式时，给出建议
  let suggestion: string | undefined;
  if (best.mode !== selectedMode) {
    const selectedMeta = COMPOSITION_MODES.find((m) => m.id === selectedMode)!;
    suggestion = `当前布局更接近「${bestMeta.label}」（${bestMeta.expression}）。如需表达「${selectedMeta.expression}」，请参考辅助线调整元素位置。`;
  }

  return {
    detectedType: best.mode,
    expression: bestMeta.expression,
    matchScore,
    suggestion,
  };
}

// ===== Brain 预置元素：根据 Director Brain 分析结果自动生成初始元素 =====
// 让构图工作台开箱即用，反映 Brain 的故事理解
export function generateBrainElements(
  emotion: string,
  expressions: string[],
): CompositionElement[] {
  const baseId = `brain-${Date.now()}`;
  // 根据情绪/表达选择初始布局
  const isOppressive = emotion.includes("压") || expressions.includes("压抑");
  const isLonely = expressions.includes("孤独");
  const isTense = expressions.includes("危险") || expressions.includes("悬念");

  if (isOppressive || isTense) {
    // 对峙场景：两个元素在画面左右，留出中间负空间
    return [
      { id: `${baseId}-p1`, type: "person", x: 0.25, y: 0.55, size: 0.09 },
      { id: `${baseId}-p2`, type: "person", x: 0.75, y: 0.55, size: 0.09 },
      { id: `${baseId}-b`, type: "building", x: 0.5, y: 0.7, size: 0.18 },
    ];
  }
  if (isLonely) {
    // 孤独场景：单一人物偏居一隅
    return [
      { id: `${baseId}-p`, type: "person", x: 0.3, y: 0.65, size: 0.08 },
      { id: `${baseId}-t`, type: "tree", x: 0.7, y: 0.4, size: 0.12 },
    ];
  }
  // 默认：三分法布局
  return [
    { id: `${baseId}-p`, type: "person", x: 1 / 3, y: 2 / 3, size: 0.08 },
    { id: `${baseId}-t`, type: "tree", x: 2 / 3, y: 1 / 3, size: 0.1 },
  ];
}
