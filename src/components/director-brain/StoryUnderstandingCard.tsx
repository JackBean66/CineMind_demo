import type { StoryUnderstanding } from "@/types/schema";
import ExplainPopover from "@/components/explain/ExplainPopover";

interface StoryUnderstandingCardProps {
  data: StoryUnderstanding;
  onPatch: <K extends keyof StoryUnderstanding>(
    key: K,
    value: StoryUnderstanding[K],
  ) => void;
  storyContext: string;
}

const FIELDS: Array<{
  key: keyof StoryUnderstanding;
  label: string;
  labelEn: string;
  question: string;
}> = [
  {
    key: "genre",
    label: "故事类型",
    labelEn: "Genre",
    question: "为什么判断这个故事类型是当前这个？",
  },
  {
    key: "theme",
    label: "主题",
    labelEn: "Theme",
    question: "为什么这个故事的主题是这个？它如何影响整体表达？",
  },
  {
    key: "relationship",
    label: "人物关系",
    labelEn: "Relationship",
    question: "为什么人物关系是这个？它如何推动故事？",
  },
  {
    key: "emotion",
    label: "情绪",
    labelEn: "Emotion",
    question: "为什么选择这个情绪基调？它如何影响观众感受？",
  },
  {
    key: "pacing",
    label: "节奏",
    labelEn: "Pacing",
    question: "为什么推荐这个节奏？它如何配合故事的情绪？",
  },
];

// 故事理解卡片：5 个字段 inline 可编辑
export default function StoryUnderstandingCard({
  data,
  onPatch,
  storyContext,
}: StoryUnderstandingCardProps) {
  return (
    <section className="border border-ink-700 bg-ink-900 p-7 animate-fade-up">
      <div className="mb-6 flex items-baseline justify-between">
        <div>
          <h3 className="font-display text-2xl font-medium">故事理解</h3>
          <p className="caption mt-1 text-[0.6rem] text-paper-500">
            Story Understanding
          </p>
        </div>
        <ExplainPopover
          question="Director Brain 是如何理解这个故事的整体的？故事理解这五个维度如何相互影响？"
          context={storyContext}
        />
      </div>

      <div className="grid grid-cols-2 gap-x-8 gap-y-5">
        {FIELDS.map((field) => (
          <div key={field.key} className="group">
            <div className="caption mb-1.5 text-[0.55rem] text-paper-500">
              {field.label} · {field.labelEn}
            </div>
            <input
              value={data[field.key]}
              onChange={(e) => onPatch(field.key, e.target.value)}
              className="w-full border-b border-transparent bg-transparent font-serif text-lg text-paper-50 transition-colors hover:border-ink-600 focus:border-paper-50"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
