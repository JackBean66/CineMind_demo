// Mock 数据：无 DeepSeek API Key 时模拟流式分析
// 提供与真实 API 相同的接口签名，便于后续无缝切换
import type { DirectorBrainResult } from "@/types/schema";

// 判断是否使用 Mock 模式（无 API key 时自动启用）
export function isMockMode(): boolean {
  return !import.meta.env.VITE_DEEPSEEK_API_KEY;
}

// 预设的 Brain 分析结果（基于"律师与制毒犯雨夜对峙"故事）
// 实际开发中真实 API 会根据不同故事返回不同结果
const MOCK_RESULT: DirectorBrainResult = {
  storyUnderstanding: {
    genre: "犯罪",
    theme: "正义与欲望",
    relationship: "对立",
    emotion: "压迫",
    pacing: "慢节奏",
  },
  creativeIntent: {
    expressions: ["压抑", "孤独", "危险", "悬念"],
  },
  directorAnalysis: {
    recommendations: [
      {
        technique: "长镜头",
        reason:
          "延长单个镜头的持续时间，让观众沉浸在对峙的紧张氛围中，无法逃避情绪的累积与爆发",
      },
      {
        technique: "低机位",
        reason:
          "从下往上拍摄人物，增强人物的压迫感与权力感，让观众感受到制毒犯的危险与律师的紧绷",
      },
      {
        technique: "静态构图",
        reason:
          "避免镜头运动分散注意力，把视觉重心集中在人物对峙的眼神交锋与微表情上",
      },
      {
        technique: "逆光",
        reason:
          "雨夜场景中逆光能勾勒人物轮廓，隐藏面部细节，强化神秘感与身份的不确定性",
      },
      {
        technique: "浅景深",
        reason:
          "虚化背景雨幕与城市灯光，让人物从环境中分离，突出心理层面的孤独对峙",
      },
    ],
  },
};

// 模拟流式输出：把 JSON 字符串拆成小 chunk 逐个返回
// 模拟真实 API 的流式体验（每 30-60ms 返回 2-5 个字符）
export async function mockAnalyzeStory(
  story: string,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<DirectorBrainResult> {
  const fullJson = JSON.stringify(MOCK_RESULT, null, 2);

  // 拆分为不等长的 chunk（2-6 字符）
  const chunks: string[] = [];
  let i = 0;
  while (i < fullJson.length) {
    const size = Math.floor(Math.random() * 5) + 2;
    chunks.push(fullJson.slice(i, i + size));
    i += size;
  }

  // 逐个返回，模拟网络延迟
  for (const chunk of chunks) {
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    onChunk(chunk);
    await new Promise((resolve) => setTimeout(resolve, 25 + Math.random() * 35));
  }

  return MOCK_RESULT;
}

// 模拟"为什么"解释
export async function mockExplainWhy(
  question: string,
  _context?: string,
  signal?: AbortSignal,
): Promise<string> {
  // 简单的预设解释映射
  const explanations: Record<string, string> = {
    长镜头:
      "长镜头保持时空连续性，不通过剪辑打断情绪。在对峙场景中，它让观众与角色共同承受时间的重量，紧张感在沉默中持续累积，比快速剪辑更有压迫力。",
    低机位:
      "低机位让观众仰视人物，视觉上放大人物的体积感与权力感。制毒犯在低机位下显得更具威胁，律师则显得被处境压迫，这种视角强化了双方的力量不对等。",
    "静态构图":
      "静态构图拒绝运动，强迫观众凝视。当画面不动时，观众的注意力只能转向人物的眼神、呼吸与微动作，对峙的心理张力因此被放大到极致。",
    逆光:
      "逆光把人物变成剪影，面部细节消失在阴影中。这种不确定性正是悬念的来源——观众看不清制毒犯的表情，无法预判他下一步的行动，危险感由此而生。",
    "浅景深":
      "浅景深把人物从环境中剥离。雨幕、灯光、城市都化作模糊的光斑，只有对峙的两个人是清晰的。这种视觉上的孤立，隐喻了他们在道德深渊中的孤独对峙。",
  };

  // 匹配预设解释
  for (const key of Object.keys(explanations)) {
    if (question.includes(key)) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      return explanations[key];
    }
  }

  // 默认解释
  await new Promise((resolve) => setTimeout(resolve, 400));
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
  return "这个选择契合当前故事的情绪与主题，能强化你想表达的创作意图。在专业电影创作中，技术与叙事从来不可分割——每一个参数都是表达的工具。";
}

// 模拟重新推理（返回略不同的结果，模拟 Brain 重新思考）
export async function mockReAnalyze(
  _currentResult: DirectorBrainResult,
  _story: string,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<DirectorBrainResult> {
  return mockAnalyzeStory("", onChunk, signal);
}

// 模拟 Brain 生成色彩风格推荐
// 根据故事上下文关键词匹配不同风格集
export async function mockGenerateColorStyles(
  storyContext: string,
  signal?: AbortSignal,
): Promise<string[]> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  if (signal?.aborted) throw new DOMException("Aborted", "AbortError");

  // 关键词匹配
  if (storyContext.includes("犯罪") || storyContext.includes("压迫") || storyContext.includes("危险")) {
    return ["雨夜冷调", "深蓝压抑", "低饱和黑白", "霓虹对比"];
  }
  if (storyContext.includes("孤独") || storyContext.includes("迷茫")) {
    return ["冷调孤寂", "低饱和灰绿", "复古胶片", "雨夜青蓝"];
  }
  if (storyContext.includes("梦境") || storyContext.includes("现实")) {
    return ["暖色梦境", "高饱和奇幻", "青橙对比", "复古胶片"];
  }
  if (storyContext.includes("都市") || storyContext.includes("夜")) {
    return ["霓虹赛博", "青橙对比", "低饱和冷调", "暖黄街灯"];
  }
  // 默认
  return ["电影暖橙", "青橙对比", "复古胶片", "低饱和冷调"];
}
