// Export 操作面板：中英 Prompt 卡片 + 即梦发送按钮 + 结果展示
import { useState } from "react";
import {
  Share2,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  ExternalLink,
  ImageIcon,
} from "lucide-react";
import { isJimengMockMode } from "@/lib/jimeng";
import { copyText } from "@/lib/clipboard";

interface ExportActionsPanelProps {
  promptZh: string;
  promptEn: string;
  jimengStatus: "idle" | "generating" | "done" | "error";
  jimengImageUrl: string | null;
  jimengError: string | null;
  onSendToJimeng: () => void;
}

export default function ExportActionsPanel({
  promptZh,
  promptEn,
  jimengStatus,
  jimengImageUrl,
  jimengError,
  onSendToJimeng,
}: ExportActionsPanelProps) {
  const [copiedZh, setCopiedZh] = useState(false);
  const [copiedEn, setCopiedEn] = useState(false);

  const isMock = isJimengMockMode();

  const copyToClipboard = async (text: string, lang: "zh" | "en") => {
    try {
      await copyText(text);
      if (lang === "zh") {
        setCopiedZh(true);
        setTimeout(() => setCopiedZh(false), 2000);
      } else {
        setCopiedEn(true);
        setTimeout(() => setCopiedEn(false), 2000);
      }
    } catch (err) {
      console.error("复制失败:", err);
    }
  };

  return (
    <div className="flex h-full w-[28rem] shrink-0 flex-col border-l border-ink-700 bg-ink-900">
      <div className="border-b border-ink-700 p-5">
        <div className="mb-3 flex items-center gap-2">
          <Share2 size={14} strokeWidth={1.5} className="text-paper-400" />
          <span className="caption text-[0.6rem] text-paper-400">
            Export Actions · 导出操作
          </span>
        </div>
        <div className="font-display text-2xl font-semibold leading-tight">
          发送至生成
        </div>
        <p className="caption mt-1 text-[0.6rem] text-paper-500">
          中英双语 Prompt · 即梦生图
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {/* 中文 Prompt */}
        <div className="mb-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="caption text-[0.55rem] text-paper-500">
              Prompt (中文)
            </span>
            <button
              onClick={() => copyToClipboard(promptZh, "zh")}
              className="flex items-center gap-1 text-[0.6rem] text-paper-400 transition-colors hover:text-paper-100"
            >
              {copiedZh ? (
                <>
                  <Check size={11} strokeWidth={1.5} />
                  已复制
                </>
              ) : (
                <>
                  <Copy size={11} strokeWidth={1.5} />
                  复制
                </>
              )}
            </button>
          </div>
          <div className="border border-ink-700 bg-ink-850 p-3">
            <p className="text-[0.7rem] leading-relaxed text-paper-200">
              {promptZh}
            </p>
          </div>
        </div>

        {/* 英文 Prompt */}
        <div className="mb-6">
          <div className="mb-2 flex items-center justify-between">
            <span className="caption text-[0.55rem] text-paper-500">
              Prompt (English)
            </span>
            <button
              onClick={() => copyToClipboard(promptEn, "en")}
              className="flex items-center gap-1 text-[0.6rem] text-paper-400 transition-colors hover:text-paper-100"
            >
              {copiedEn ? (
                <>
                  <Check size={11} strokeWidth={1.5} />
                  Copied
                </>
              ) : (
                <>
                  <Copy size={11} strokeWidth={1.5} />
                  Copy
                </>
              )}
            </button>
          </div>
          <div className="border border-ink-700 bg-ink-850 p-3">
            <p className="font-mono text-[0.65rem] leading-relaxed text-paper-300">
              {promptEn}
            </p>
          </div>
        </div>

        {/* Mock 模式提示 */}
        {isMock && (
          <div className="mb-5 border-l-2 border-paper-600 bg-ink-850 p-3">
            <p className="caption mb-1 text-[0.55rem] text-paper-500">
              Mock Mode · 演示模式
            </p>
            <p className="text-[0.65rem] leading-relaxed text-paper-400">
              未配置 <code className="font-mono text-paper-200">VITE_ARK_API_KEY</code>，
              点击下方按钮将仅复制 Prompt。配置 key 后可真实调用火山引擎方舟生图。
            </p>
          </div>
        )}

        {/* 即梦发送按钮 */}
        <button
          onClick={onSendToJimeng}
          disabled={jimengStatus === "generating"}
          className="group flex w-full items-center justify-center gap-2 border border-paper-50 bg-paper-50 px-4 py-3 text-sm font-medium text-ink-950 transition-colors hover:bg-paper-200 disabled:opacity-50"
        >
          {jimengStatus === "generating" ? (
            <>
              <Loader2 size={14} strokeWidth={1.5} className="animate-spin" />
              生成中...
            </>
          ) : (
            <>
              <ExternalLink size={14} strokeWidth={1.5} />
              {isMock ? "复制 Prompt（Mock）" : "发送到即梦生图"}
            </>
          )}
        </button>

        {/* 结果展示 */}
        {jimengStatus === "done" && (
          <div className="mt-6 border border-ink-700 bg-ink-850 p-4">
            <div className="mb-3 flex items-center gap-2">
              <ImageIcon size={12} strokeWidth={1.5} className="text-paper-300" />
              <span className="caption text-[0.6rem] text-paper-300">
                Generated Image · 生成结果
              </span>
            </div>
            {jimengImageUrl ? (
              <div className="space-y-3">
                <img
                  src={jimengImageUrl}
                  alt="即梦生成结果"
                  className="w-full border border-ink-700"
                />
                <a
                  href={jimengImageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1 border border-ink-700 py-2 text-[0.65rem] text-paper-300 transition-colors hover:border-paper-400 hover:text-paper-100"
                >
                  <ExternalLink size={10} strokeWidth={1.5} />
                  在新窗口打开（URL 24h 内有效）
                </a>
              </div>
            ) : (
              <p className="text-[0.65rem] text-paper-400">
                Prompt 已复制到剪贴板。配置 VITE_ARK_API_KEY 后可真实生图。
              </p>
            )}
          </div>
        )}

        {jimengStatus === "error" && (
          <div className="mt-6 flex items-start gap-2 border border-red-900 bg-red-950/40 p-3 text-red-300">
            <AlertCircle
              size={12}
              strokeWidth={1.5}
              className="mt-0.5 shrink-0"
            />
            <div>
              <p className="caption mb-1 text-[0.55rem]">Error · 生成失败</p>
              <p className="text-[0.65rem] leading-relaxed">{jimengError}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
