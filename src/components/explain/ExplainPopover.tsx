import { useEffect, useRef, useState } from "react";
import { HelpCircle, X, Loader2 } from "lucide-react";
import { explainWhy } from "@/lib/deepseek";
import { cn } from "@/lib/utils";

interface ExplainPopoverProps {
  question: string;
  context?: string;
  label?: string;
  align?: "left" | "right";
}

type ExplainStatus = "idle" | "loading" | "done" | "error";

// Creative Explain 贯穿组件
// 所有工作台复用：点击"为什么"按钮，展开 Brain 的专业解释
export default function ExplainPopover({
  question,
  context,
  label = "为什么",
  align = "left",
}: ExplainPopoverProps) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<ExplainStatus>("idle");
  const [answer, setAnswer] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const handleOpen = async () => {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    setStatus("loading");
    setAnswer("");

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await explainWhy(question, context, controller.signal);
      setAnswer(result);
      setStatus("done");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setStatus("error");
      setAnswer("解释生成失败，请稍后重试。");
    }
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="group inline-flex items-center gap-1 text-xs text-paper-500 transition-colors hover:text-paper-50"
      >
        <HelpCircle size={12} strokeWidth={1.5} />
        <span className="caption text-[0.625rem]">{label}</span>
      </button>

      {open && (
        <>
          {/* 透明 backdrop，点击关闭 */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />

          {/* 浮层 */}
          <div
            className={cn(
              "absolute top-full z-50 mt-2 w-80 border border-ink-600 bg-ink-850 p-5 shadow-2xl",
              align === "right" ? "right-0" : "left-0",
            )}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="caption text-[0.55rem] text-paper-500">
                Creative Explain
              </span>
              <button
                onClick={() => setOpen(false)}
                className="text-paper-600 hover:text-paper-50"
              >
                <X size={12} strokeWidth={1.5} />
              </button>
            </div>

            <p className="caption mb-3 text-[0.6rem] text-paper-400">
              {question.length > 50 ? question.slice(0, 50) + "..." : question}
            </p>

            {status === "loading" && (
              <div className="flex items-center gap-2 py-4 text-paper-400">
                <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
                <span className="text-xs">Brain 思考中...</span>
              </div>
            )}

            {status === "done" && (
              <p className="font-serif text-sm leading-relaxed text-paper-100">
                {answer}
              </p>
            )}

            {status === "error" && (
              <p className="text-xs text-red-400">{answer}</p>
            )}
          </div>
        </>
      )}
    </>
  );
}
