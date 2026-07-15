import { useState } from "react";
import { X } from "lucide-react";
import ExplainPopover from "@/components/explain/ExplainPopover";

interface CreativeIntentCardProps {
  expressions: string[];
  onPatch: (expressions: string[]) => void;
  storyContext: string;
}

// 创作意图卡片：推荐表达标签，可添加/删除
export default function CreativeIntentCard({
  expressions,
  onPatch,
  storyContext,
}: CreativeIntentCardProps) {
  const [newTag, setNewTag] = useState("");

  const handleAddTag = () => {
    const trimmed = newTag.trim();
    if (trimmed && !expressions.includes(trimmed)) {
      onPatch([...expressions, trimmed]);
      setNewTag("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    onPatch(expressions.filter((e) => e !== tag));
  };

  return (
    <section className="border border-ink-700 bg-ink-900 p-7 animate-fade-up">
      <div className="mb-6 flex items-baseline justify-between">
        <div>
          <h3 className="font-display text-2xl font-medium">创作意图</h3>
          <p className="caption mt-1 text-[0.6rem] text-paper-500">
            Creative Intent · 推荐表达
          </p>
        </div>
        <ExplainPopover
          question="这些推荐表达如何共同构建故事的情感基调？它们与故事理解的关系是什么？"
          context={storyContext}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {expressions.map((exp) => (
          <span
            key={exp}
            className="group inline-flex items-center gap-2 border border-ink-600 bg-ink-850 px-4 py-2 font-serif text-base text-paper-50"
          >
            {exp}
            <button
              onClick={() => handleRemoveTag(exp)}
              className="text-paper-600 opacity-0 transition-opacity hover:text-paper-50 group-hover:opacity-100"
            >
              <X size={12} strokeWidth={1.5} />
            </button>
          </span>
        ))}

        {/* 添加新标签 */}
        <input
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddTag();
            }
          }}
          onBlur={handleAddTag}
          placeholder="添加表达..."
          className="min-w-[100px] flex-1 border border-dashed border-ink-600 bg-transparent px-4 py-2 font-serif text-base text-paper-50 placeholder:text-paper-600 focus:border-paper-500"
        />
      </div>
    </section>
  );
}
