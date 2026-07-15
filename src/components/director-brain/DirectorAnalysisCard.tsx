import type { DirectorRecommendation } from "@/types/schema";
import ExplainPopover from "@/components/explain/ExplainPopover";

interface DirectorAnalysisCardProps {
  recommendations: DirectorRecommendation[];
  storyContext: string;
}

// 导演分析卡片：推荐技法列表，每条带"为什么"解释
export default function DirectorAnalysisCard({
  recommendations,
  storyContext,
}: DirectorAnalysisCardProps) {
  return (
    <section className="border border-ink-700 bg-ink-900 p-7 animate-fade-up">
      <div className="mb-6 flex items-baseline justify-between">
        <div>
          <h3 className="font-display text-2xl font-medium">导演分析</h3>
          <p className="caption mt-1 text-[0.6rem] text-paper-500">
            Director Analysis · 推荐技法
          </p>
        </div>
        <ExplainPopover
          question="这些导演技法的组合如何共同服务于故事的情感表达？它们的协同关系是什么？"
          context={storyContext}
        />
      </div>

      <div className="divide-y divide-ink-700">
        {recommendations.map((rec, idx) => (
          <div
            key={idx}
            className="group relative py-5 first:pt-0 last:pb-0"
          >
            <div className="flex items-start gap-5">
              <span className="mt-1 font-mono text-xs text-paper-600">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="flex-1">
                <div className="mb-1.5 flex items-center gap-3">
                  <h4 className="font-serif text-xl font-medium text-paper-50">
                    {rec.technique}
                  </h4>
                  <ExplainPopover
                    question={`为什么推荐使用「${rec.technique}」？它在当前故事中如何起作用？`}
                    context={storyContext}
                    label="深入了解"
                  />
                </div>
                <p className="font-serif text-sm leading-relaxed text-paper-300">
                  {rec.reason}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
