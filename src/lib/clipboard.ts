// 剪贴板工具：navigator.clipboard 不可用或不聚焦时使用 fallback
// 解决 "Document is not focused" 等剪贴板错误
export async function copyText(text: string): Promise<void> {
  // 优先使用现代 Clipboard API（需 secure context）
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // 失败则回退到 execCommand
    }
  }

  // Fallback：临时 textarea + execCommand('copy')
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.top = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  try {
    if (!document.execCommand("copy")) {
      throw new Error("复制失败");
    }
  } finally {
    document.body.removeChild(textarea);
  }
}
