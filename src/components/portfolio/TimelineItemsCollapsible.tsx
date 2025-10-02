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
            <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#ffedd5] ring-8 ring-[#f7f3ee]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#d97706]" />
            </span>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <time className="text-xs tracking-wide text-[#a27e48] uppercase">
                {item.period}
              </time>
            </div>
            <h4 className="text-lg font-semibold">
              {item.title} <span className="text-[#6b7280]">— {item.org}</span>
            </h4>
            <p className="mt-1 text-[#4b5563]">{item.description}</p>

            {item.highlights && item.highlights.length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-[#4b5563]">
                {item.highlights.map((h, i) => (
                  <li key={i} className="leading-relaxed">
                    {h}
                  </li>
                ))}
              </ul>
            )}

            {item.tags && item.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {item.tags.map((t, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center rounded-full border border-[#fae8c8] bg-[#fffbeb] px-3 py-1 text-sm text-[#a16207]"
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
          className="rounded-full bg-[#d97706] px-6 text-white hover:bg-[#b45309]"
        >
          {isExpanded ? "閉じる" : "もっと見る"}
        </Button>
      </div>
    </>
  );
}
