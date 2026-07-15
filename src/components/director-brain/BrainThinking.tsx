import { useEffect, useRef } from "react";

interface BrainThinkingProps {
  rawStream: string;
}

// Brain 流式输出展示：显示原始 JSON token 累积，营造"思考中"的氛围
export default function BrainThinking({ rawStream }: BrainThinkingProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [rawStream]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-ink-700 px-8 py-5">
        <div className="flex h-2 w-2">
          <span className="h-2 w-2 animate-ping rounded-full bg-paper-50 opacity-75" />
          <span className="absolute h-2 w-2 rounded-full bg-paper-50" />
        </div>
        <div>
          <p className="font-display text-2xl font-medium">
            Director Brain
          </p>
          <p className="caption text-[0.6rem] text-paper-500">
            正在理解故事 · 完成专业创作决策
          </p>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-8 py-6"
      >
        <p className="caption mb-4 text-paper-600">推理过程 · Reasoning Stream</p>
        <pre className="cursor-blink font-mono text-xs leading-relaxed text-paper-300 whitespace-pre-wrap break-all">
          {rawStream}
        </pre>
      </div>
    </div>
  );
}
