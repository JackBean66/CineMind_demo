// 创作方案 Markdown 渲染（简易解析，避免引入 markdown 库）
import type { ReactNode } from "react";
import { FileText } from "lucide-react";

interface CreativePlanViewerProps {
  markdown: string;
}

// 简易 Markdown → JSX 转换（仅支持本产品使用的子集）
function renderMarkdown(md: string): ReactNode {
  const lines = md.split("\n");
  const blocks: ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (key: string) => {
    if (listBuffer.length === 0) return;
    blocks.push(
      <ul key={key} className="my-2 space-y-1 pl-4">
        {listBuffer.map((item, i) => (
          <li
            key={i}
            className="text-[0.75rem] leading-relaxed text-paper-300"
          >
            {renderInline(item)}
          </li>
        ))}
      </ul>,
    );
    listBuffer = [];
  };

  lines.forEach((line, idx) => {
    if (line.startsWith("## ")) {
      flushList(`list-${idx}`);
      blocks.push(
        <h3
          key={`h-${idx}`}
          className="font-display mt-5 mb-2 text-lg font-semibold text-paper-50"
        >
          {line.slice(3)}
        </h3>,
      );
    } else if (line.startsWith("# ")) {
      flushList(`list-${idx}`);
      blocks.push(
        <h2
          key={`h-${idx}`}
          className="font-display mb-3 text-2xl font-semibold text-paper-50"
        >
          {line.slice(2)}
        </h2>,
      );
    } else if (line.startsWith("> ")) {
      flushList(`list-${idx}`);
      blocks.push(
        <blockquote
          key={`bq-${idx}`}
          className="border-l-2 border-paper-600 pl-3 py-1 my-3 text-[0.7rem] italic text-paper-400"
        >
          {renderInline(line.slice(2))}
        </blockquote>,
      );
    } else if (line.startsWith("- ")) {
      listBuffer.push(line.slice(2));
    } else if (/^\d+\.\s/.test(line)) {
      listBuffer.push(line.replace(/^\d+\.\s/, ""));
    } else if (line === "---") {
      flushList(`list-${idx}`);
      blocks.push(
        <hr key={`hr-${idx}`} className="my-4 border-ink-700" />,
      );
    } else if (line.trim() === "") {
      flushList(`list-${idx}`);
    } else {
      flushList(`list-${idx}`);
      blocks.push(
        <p
          key={`p-${idx}`}
          className="text-[0.75rem] leading-relaxed text-paper-200"
        >
          {renderInline(line)}
        </p>,
      );
    }
  });
  flushList("list-final");
  return blocks;
}

// 行内格式：**bold**
function renderInline(text: string): ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-medium text-paper-50">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default function CreativePlanViewer({
  markdown,
}: CreativePlanViewerProps) {
  return (
    <div className="flex h-full w-[calc(100%-28rem)] shrink-0 flex-col border-r border-ink-700 bg-ink-900">
      <div className="border-b border-ink-700 p-5">
        <div className="mb-3 flex items-center gap-2">
          <FileText size={14} strokeWidth={1.5} className="text-paper-400" />
          <span className="caption text-[0.6rem] text-paper-400">
            Creative Plan · 完整创作方案
          </span>
        </div>
        <div className="font-display text-2xl font-semibold leading-tight">
          创作方案
        </div>
        <p className="caption mt-1 text-[0.6rem] text-paper-500">
          汇总所有工作台决策
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5">
        {renderMarkdown(markdown)}
      </div>
    </div>
  );
}
