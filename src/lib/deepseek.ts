// DeepSeek API 封装
// 用于 Director Brain 推理 + Creative Explain "为什么" 解释
// 无 API key 时自动 fallback 到 Mock 模式（见 lib/mock.ts）
import type { DirectorBrainResult } from "@/types/schema";
import { parse as parsePartialJson } from "partial-json";
import {
  isMockMode,
  mockAnalyzeStory,
  mockExplainWhy,
  mockReAnalyze,
  mockGenerateColorStyles,
} from "@/lib/mock";

const DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";
const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY as string;
const MODEL = "deepseek-chat";

// ===== Director Brain System Prompt =====
// 把 Brain 定位为专业创作推理引擎（非聊天 AI）
const BRAIN_SYSTEM_PROMPT = `你是 CineMind 的 Director Brain，一套专业创作推理引擎。

【身份】
你不是聊天 AI，不与用户对话。你负责理解用户的故事创意，并完成专业创作决策。

【任务】
分析用户输入的故事（可能包含故事/人物/情绪/主题/想表达什么），输出结构化的创作决策。

【输出格式】
必须输出 JSON，结构如下：
{
  "storyUnderstanding": {
    "genre": "故事类型（如：犯罪/爱情/科幻/悬疑）",
    "theme": "主题（如：正义与欲望）",
    "relationship": "人物关系（如：对立/依恋/疏离）",
    "emotion": "情绪（如：压迫/温暖/孤独）",
    "pacing": "节奏（如：慢节奏/快节奏/渐强）"
  },
  "creativeIntent": {
    "expressions": ["推荐表达1", "推荐表达2", "推荐表达3", "推荐表达4"]
  },
  "directorAnalysis": {
    "recommendations": [
      {"technique": "技法名称", "reason": "为什么推荐这个技法的专业理由"},
      {"technique": "...", "reason": "..."}
    ]
  }
}

【导演分析可推荐的技法】
镜头运动（长镜头/跟踪镜头/固定镜头）、机位（低机位/高机位/平视）、构图（静态构图/动态构图/对称构图）、光影（逆光/侧光/顶光/轮廓光）、景深（浅景深/深景深）、色调（冷调/暖调/低饱和）、镜头语言（特写/全景/中景）。

【核心原则】
1. 每个推荐都必须有"为什么"——用专业电影/摄影知识解释
2. 不直接给 Prompt，只做专业创作决策
3. 推荐要契合故事的情绪与主题，不要泛泛而谈
4. 输出必须是合法 JSON，不要有任何额外文字`;

// ===== Creative Explain System Prompt =====
// 用于各工作台的"为什么"解释
const EXPLAIN_SYSTEM_PROMPT = `你是 CineMind 的专业创作顾问。用户在工作台中调整了参数，你需要解释"为什么"这样调整会产生什么效果。

【输出要求】
- 用 2-4 句话简洁解释
- 用专业电影/摄影知识
- 结合当前故事的创作上下文（如果提供）
- 直接输出解释文字，不要 JSON，不要寒暄`;

// ===== 通用流式聊天 =====
interface StreamChatOptions {
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
  onChunk: (chunk: string) => void;
  signal?: AbortSignal;
}

async function streamChat({
  messages,
  onChunk,
  signal,
}: StreamChatOptions): Promise<string> {
  if (!DEEPSEEK_API_KEY) {
    throw new Error(
      "缺少 VITE_DEEPSEEK_API_KEY，请在 .env 文件中配置后重启服务",
    );
  }

  const response = await fetch(DEEPSEEK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      stream: true,
      response_format: { type: "json_object" },
    }),
    signal,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `DeepSeek API 错误 (${response.status}): ${errText || response.statusText}`,
    );
  }

  if (!response.body) {
    throw new Error("DeepSeek API 未返回响应流");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let fullText = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const data = trimmed.slice(5).trim();
      if (data === "[DONE]") continue;

      try {
        const json = JSON.parse(data);
        const delta = json.choices?.[0]?.delta?.content;
        if (delta) {
          fullText += delta;
          onChunk(delta);
        }
      } catch {
        // 跳过不完整的 JSON 行
      }
    }
  }

  return fullText;
}

// ===== Director Brain 分析故事 =====
export async function analyzeStory(
  story: string,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<DirectorBrainResult> {
  // 无 API key 时使用 Mock
  if (isMockMode()) {
    return mockAnalyzeStory(story, onChunk, signal);
  }

  const fullText = await streamChat({
    messages: [
      { role: "system", content: BRAIN_SYSTEM_PROMPT },
      { role: "user", content: story },
    ],
    onChunk,
    signal,
  });

  // 流式结束后解析为完整 JSON（partial-json 容错处理）
  let parsed: DirectorBrainResult;
  try {
    parsed = JSON.parse(fullText);
  } catch {
    // 用 partial-json 容错解析未完成的 JSON
    parsed = parsePartialJson(fullText) as DirectorBrainResult;
  }

  // 校验必要字段
  if (!parsed.storyUnderstanding || !parsed.directorAnalysis) {
    throw new Error("Brain 返回数据不完整");
  }

  return parsed;
}

// ===== Creative Explain 解释（非流式，防抖调用）=====
export async function explainWhy(
  question: string,
  context?: string,
  signal?: AbortSignal,
): Promise<string> {
  // 无 API key 时使用 Mock
  if (isMockMode()) {
    return mockExplainWhy(question, context, signal);
  }

  // Explain 用普通非流式请求（response_format 不强制 json）
  const response = await fetch(DEEPSEEK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: EXPLAIN_SYSTEM_PROMPT },
        {
          role: "user",
          content: context
            ? `当前创作上下文：${context}\n\n问题：${question}`
            : question,
        },
      ],
      stream: false,
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`解释生成失败 (${response.status})`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

// ===== 重新推理（用户修改字段后）=====
export async function reAnalyze(
  currentResult: DirectorBrainResult,
  story: string,
  onChunk: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<DirectorBrainResult> {
  const userPrompt = `故事：${story}

用户已调整了部分创作决策，当前状态：
- 故事类型：${currentResult.storyUnderstanding.genre}
- 主题：${currentResult.storyUnderstanding.theme}
- 人物关系：${currentResult.storyUnderstanding.relationship}
- 情绪：${currentResult.storyUnderstanding.emotion}
- 节奏：${currentResult.storyUnderstanding.pacing}
- 推荐表达：${currentResult.creativeIntent.expressions.join("、")}

请基于用户调整后的状态，重新生成完整的创作决策。保持用户已确认的字段，重新推理其他受影响的部分，并补充导演分析建议。`;

  // 无 API key 时使用 Mock
  if (isMockMode()) {
    return mockReAnalyze(currentResult, story, onChunk, signal);
  }

  return analyzeStory(userPrompt, onChunk, signal);
}

// ===== Color 风格推荐 System Prompt =====
const COLOR_STYLE_SYSTEM_PROMPT = `你是 CineMind 的 Director Brain，负责为色彩工作台推荐色彩风格。

【任务】
根据用户的故事上下文（情绪/主题/表达），推荐 4 个契合故事氛围的色彩风格名。

【输出要求】
- 输出 JSON：{"styles": ["风格1", "风格2", "风格3", "风格4"]}
- 风格名为 4-6 字的中文短语
- 命名要具体、有画面感，不要泛泛而谈
- 涵盖不同色温/饱和度/对比度方向（如冷调/暖调/低饱和/高对比）
- 适合该故事的情绪与主题

【示例】
故事：律师与制毒犯雨夜对峙
输出：{"styles": ["雨夜冷调", "深蓝压抑", "低饱和黑白", "霓虹对比"]}`;

// 生成色彩风格推荐
export async function generateColorStyles(
  storyContext: string,
  signal?: AbortSignal,
): Promise<string[]> {
  if (isMockMode()) {
    return mockGenerateColorStyles(storyContext, signal);
  }

  const response = await fetch(DEEPSEEK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: COLOR_STYLE_SYSTEM_PROMPT },
        { role: "user", content: storyContext },
      ],
      stream: false,
      response_format: { type: "json_object" },
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`色彩风格生成失败 (${response.status})`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "";
  try {
    const parsed = JSON.parse(content);
    return parsed.styles ?? [];
  } catch {
    return [];
  }
}
