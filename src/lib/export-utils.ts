// Export 模块工具：生成完整创作方案 Markdown + 中英双语 Prompt
import type {
  CameraState,
  ColorState,
  CompositionElement,
  CompositionState,
  DirectorBrainResult,
  LightingState,
} from "@/types/schema";
import { COMPOSITION_MODES, ELEMENT_PRESETS } from "@/lib/composition-detect";
import { CAMERA_PARAMS } from "@/lib/camera-params";
import { LIGHTING_MODES } from "@/lib/lighting-modes";

export interface ExportContext {
  brain: DirectorBrainResult | null;
  composition: CompositionState;
  camera: CameraState;
  lighting: LightingState;
  color: ColorState;
}

// 生成完整 Markdown 方案
export function generatePlanMarkdown(ctx: ExportContext): string {
  const { brain, composition, camera, lighting, color } = ctx;
  const lines: string[] = [];

  lines.push("# CineMind 创作方案");
  lines.push("");
  lines.push("> 人负责思想创作 · Director Brain 负责专业表达 · 生成模型负责最终渲染");
  lines.push("");

  // 1. 故事理解
  if (brain) {
    lines.push("## 一、故事理解");
    lines.push("");
    const s = brain.storyUnderstanding;
    lines.push(`- **故事类型**: ${s.genre}`);
    lines.push(`- **主题**: ${s.theme}`);
    lines.push(`- **人物关系**: ${s.relationship}`);
    lines.push(`- **情绪**: ${s.emotion}`);
    lines.push(`- **节奏**: ${s.pacing}`);
    lines.push("");

    // 2. 创作意图
    lines.push("## 二、创作意图");
    lines.push("");
    lines.push(`**推荐表达**: ${brain.creativeIntent.expressions.join("、")}`);
    lines.push("");

    // 3. 导演分析
    lines.push("## 三、导演分析");
    lines.push("");
    brain.directorAnalysis.recommendations.forEach((rec, idx) => {
      lines.push(`${idx + 1}. **${rec.technique}** — ${rec.reason}`);
    });
    lines.push("");
  }

  // 4. 构图方案
  lines.push("## 四、构图方案");
  lines.push("");
  const compMode = COMPOSITION_MODES.find((m) => m.id === composition.selectedMode);
  lines.push(`- **画幅比例**: ${composition.aspectRatio}`);
  lines.push(`- **构图模式**: ${compMode?.label ?? composition.selectedMode}`);
  lines.push(`- **表达情感**: ${compMode?.expression ?? ""}`);
  if (composition.currentAnalysis) {
    lines.push(
      `- **实际识别**: ${COMPOSITION_MODES.find((m) => m.id === composition.currentAnalysis!.detectedType)?.label ?? ""}（匹配度 ${composition.currentAnalysis.matchScore}%）`,
    );
  }
  lines.push(`- **画面元素**: ${describeElements(composition.elements)}`);
  lines.push("");

  // 5. 摄影参数
  lines.push("## 五、摄影参数");
  lines.push("");
  CAMERA_PARAMS.forEach((p) => {
    const opt = p.options.find((o) => o.value === camera[p.key]);
    lines.push(`- **${p.label}** (${p.labelEn}): ${opt?.label ?? camera[p.key]}${p.unit ?? ""}`);
  });
  lines.push("");

  // 6. 光影设计
  lines.push("## 六、光影设计");
  lines.push("");
  if (lighting.enabledLights.length === 0) {
    lines.push("- 仅环境光，无主光源");
  } else {
    lighting.enabledLights.forEach((id) => {
      const mode = LIGHTING_MODES.find((m) => m.id === id);
      if (mode) {
        lines.push(`- **${mode.label}** (${mode.labelEn}): ${mode.expression} — ${mode.description}`);
      }
    });
  }
  lines.push("");

  // 7. 色彩方案
  lines.push("## 七、色彩方案");
  lines.push("");
  lines.push(`- **推荐风格**: ${color.recommendedStyles.join("、") || "—"}`);
  lines.push(`- **当前风格**: ${color.selectedStyle || "—"}`);
  lines.push(`- **饱和度**: ${color.saturation}/100`);
  lines.push(`- **对比度**: ${color.contrast}/100`);
  lines.push(`- **颗粒**: ${color.grain}/100`);
  lines.push("");

  lines.push("---");
  lines.push("");
  lines.push("由 CineMind Director Brain 生成 · 待发送至即梦/可灵进行最终渲染");

  return lines.join("\n");
}

// 描述元素列表
function describeElements(elements: CompositionElement[]): string {
  if (elements.length === 0) return "无";
  return elements
    .map((el) => {
      const preset = ELEMENT_PRESETS.find((p) => p.type === el.type);
      return `${preset?.label ?? el.type}(x:${(el.x * 100).toFixed(0)},y:${(el.y * 100).toFixed(0)})`;
    })
    .join("、");
}

// 生成中文 Prompt
export function generatePromptZh(ctx: ExportContext): string {
  const { brain, composition, camera, lighting, color } = ctx;
  const parts: string[] = [];

  // 情绪/主题
  if (brain) {
    parts.push(`${brain.storyUnderstanding.emotion}的${brain.storyUnderstanding.genre}场景`);
    parts.push(`主题：${brain.storyUnderstanding.theme}`);
    if (brain.creativeIntent.expressions.length > 0) {
      parts.push(`情绪表达：${brain.creativeIntent.expressions.join("、")}`);
    }
  }

  // 构图
  const compMode = COMPOSITION_MODES.find((m) => m.id === composition.selectedMode);
  parts.push(`${composition.aspectRatio} 画幅`);
  if (compMode) parts.push(compMode.label);
  if (composition.elements.length > 0) {
    parts.push(`画面包含${describeElements(composition.elements)}`);
  }

  // 摄影
  parts.push(`${camera.focalLength}mm 焦段`);
  parts.push(
    camera.depthOfField === "shallow"
      ? "浅景深背景虚化"
      : camera.depthOfField === "deep"
        ? "深景深全清晰"
        : "中等景深",
  );
  parts.push(`${camera.cameraBrand} 摄影机配 ${camera.lensBrand} 镜头`);
  if (camera.filter !== "无") parts.push(`${camera.filter} 滤镜`);
  parts.push(`${camera.film} 胶片质感`);

  // 光影
  if (lighting.enabledLights.length > 0) {
    const lights = lighting.enabledLights
      .map((id) => LIGHTING_MODES.find((m) => m.id === id)?.label)
      .filter(Boolean)
      .join(" + ");
    parts.push(`${lights}布光`);
  }

  // 色彩
  if (color.selectedStyle) parts.push(`${color.selectedStyle}调色`);
  parts.push(
    `饱和度${color.saturation}%、对比度${color.contrast}%、颗粒${color.grain}%`,
  );

  return parts.join("，") + "。";
}

// 生成英文 Prompt
export function generatePromptEn(ctx: ExportContext): string {
  const { brain, composition, camera, lighting, color } = ctx;
  const parts: string[] = [];

  // 情绪/主题
  if (brain) {
    const emotionMap: Record<string, string> = {
      压迫: "oppressive",
      温暖: "warm",
      孤独: "lonely",
      紧张: "tense",
      神秘: "mysterious",
    };
    const genreMap: Record<string, string> = {
      犯罪: "crime",
      爱情: "romance",
      科幻: "sci-fi",
      悬疑: "mystery",
    };
    const emotion = emotionMap[brain.storyUnderstanding.emotion] ?? brain.storyUnderstanding.emotion;
    const genre = genreMap[brain.storyUnderstanding.genre] ?? brain.storyUnderstanding.genre;
    parts.push(`${emotion} ${genre} scene`);
  }

  // 构图
  const compMode = COMPOSITION_MODES.find((m) => m.id === composition.selectedMode);
  parts.push(`${composition.aspectRatio} aspect ratio`);
  if (compMode) parts.push(compMode.labelEn.toLowerCase().replace(/ /g, "-") + " composition");

  // 摄影
  parts.push(`${camera.focalLength}mm focal length`);
  parts.push(
    camera.depthOfField === "shallow"
      ? "shallow depth of field"
      : camera.depthOfField === "deep"
        ? "deep depth of field"
        : "medium depth of field",
  );
  parts.push(`${camera.cameraBrand} camera with ${camera.lensBrand} lens`);
  if (camera.filter !== "无") parts.push(`${camera.filter} filter`);
  parts.push(`${camera.film} film stock`);

  // 光影
  if (lighting.enabledLights.length > 0) {
    const lights = lighting.enabledLights
      .map((id) => LIGHTING_MODES.find((m) => m.id === id)?.labelEn)
      .filter(Boolean)
      .join(" + ");
    parts.push(`${lights} lighting`);
  }

  // 色彩
  if (color.selectedStyle) parts.push(`${color.selectedStyle} color grading`);
  parts.push(
    `saturation ${color.saturation}%, contrast ${color.contrast}%, grain ${color.grain}%`,
  );

  return parts.join(", ") + ".";
}
