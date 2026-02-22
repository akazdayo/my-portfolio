import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { TimelineItem } from "@/data/portfolio";

type Props = {
  items: TimelineItem[];
};

export default function TimelineItemsCollapsible({ items }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (items.length === 0) return null;

  return (
    <>
      <div className={isExpanded ? "" : "hidden"}>
        {items.map((item, index) => (
          <li key={index} className="mb-10 ml-6">
            <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full bg-timeline-dot ring-8 ring-site-bg">
              <span className="h-2.5 w-2.5 rounded-full bg-site-accent" />
            </span>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <time className="text-xs uppercase tracking-wide text-site-subtle">
                {item.period}
              </time>
            </div>
            <h4 className="text-lg font-semibold">
              {item.title} <span className="text-site-muted">— {item.org}</span>
            </h4>
            <p className="text-site-body mt-1">{item.description}</p>

            {item.highlights && item.highlights.length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-site-body">
                {item.highlights.map((h, i) => (
                  <li key={i} className="leading-relaxed">
                    {h}
                  </li>
                ))}
              </ul>
            )}

            {item.tags && item.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {item.tags.map((t, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center rounded-full border border-tag-border bg-tag-bg px-3 py-1 text-sm text-tag-text"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </li>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-center">
        <Button
          onClick={() => setIsExpanded(!isExpanded)}
          className="rounded-full bg-site-accent hover:bg-site-accent-hover text-white px-6"
        >
          {isExpanded ? "閉じる" : "もっと見る"}
        </Button>
      </div>
    </>
  );
}
