// 即梦（火山引擎方舟）图像生成 API 封装
// 无 VITE_ARK_API_KEY 时使用 Mock 模式（仅返回占位提示）
import type { AspectRatio } from "@/types/schema";

const ARK_API_URL =
  "https://ark.cn-beijing.volces.com/api/v3/images/generations";
const ARK_API_KEY = import.meta.env.VITE_ARK_API_KEY as string;
const MODEL = "doubao-seedream-5-0-260128";

// 判断是否使用 Mock 模式
export function isJimengMockMode(): boolean {
  return !ARK_API_KEY;
}

// 根据 aspectRatio 转换为即梦 API 的 size 参数
export function ratioToSize(ratio: AspectRatio): string {
  switch (ratio) {
    case "16:9":
      return "2560x1440";
    case "4:3":
      return "2048x1536";
    case "1:1":
      return "1440x1440";
    case "9:16":
      return "1440x2560";
    default:
      return "2560x1440";
  }
}

export interface JimengResult {
  url: string;
  isMock: boolean;
}

// 调用即梦生图 API
export async function generateImage(
  prompt: string,
  ratio: AspectRatio,
  signal?: AbortSignal,
): Promise<JimengResult> {
  // Mock 模式
  if (isJimengMockMode()) {
    // 模拟网络延迟
    await new Promise((resolve) => setTimeout(resolve, 1200));
    if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
    return {
      url: "",
      isMock: true,
    };
  }

  // 真实 API 调用
  const response = await fetch(ARK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${ARK_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      prompt,
      size: ratioToSize(ratio),
    }),
    signal,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(
      `即梦 API 错误 (${response.status}): ${errText || response.statusText}`,
    );
  }

  const data = await response.json();
  const url = data.data?.[0]?.url;
  if (!url) {
    throw new Error("即梦 API 未返回图片 URL");
  }

  return {
    url,
    isMock: false,
  };
}
