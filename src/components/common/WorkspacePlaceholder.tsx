interface WorkspacePlaceholderProps {
  step: number;
  title: string;
  titleEn: string;
  description: string;
  hint?: string;
}

// 工作台占位组件（后续模块开发时替换为真实实现）
export default function WorkspacePlaceholder({
  step,
  title,
  titleEn,
  description,
  hint,
}: WorkspacePlaceholderProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-12">
      <div className="w-full max-w-2xl">
        <div className="caption mb-6 text-paper-500">
          {String(step).padStart(2, "0")} / 06
        </div>
        <h2 className="font-display text-5xl font-semibold leading-tight">
          {title}
        </h2>
        <p className="caption mt-3 text-paper-400">{titleEn}</p>
        <p className="mt-8 max-w-lg text-body text-paper-300">{description}</p>
        {hint && (
          <div className="mt-12 border-l-2 border-paper-600 pl-4">
            <p className="caption mb-1 text-paper-500">下一步</p>
            <p className="text-body text-paper-200">{hint}</p>
          </div>
        )}
        <div className="mt-16 flex items-center gap-3 text-paper-600">
          <span className="h-px w-12 bg-paper-600" />
          <span className="caption text-[0.6rem]">Module In Development</span>
        </div>
      </div>
    </div>
  );
}
