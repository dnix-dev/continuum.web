import { faqId, type FaqSectionData } from "@/lib/faq";
import { FaqItem } from "./FaqItem";

/** A heading and one card holding its questions as rows. */
export function FaqSection({
  data,
  query,
  isOpen,
  onToggle,
}: {
  data: FaqSectionData;
  query: string;
  isOpen: (id: string) => boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <section className="mt-[30px]">
      <div className="mb-2.5 flex items-center gap-2.5">
        <h2 className="text-[17px] font-bold">{data.heading}</h2>
        <span className="flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-selected px-1.5 text-[12px] font-bold text-secondary">
          {data.questions.length}
        </span>
      </div>
      <div className="divide-y divide-border overflow-hidden rounded-[20px] bg-surface shadow-(--shadow-faq)">
        {data.questions.map((entry) => {
          const id = faqId(entry.question);
          return (
            <FaqItem
              key={id}
              id={id}
              entry={entry}
              query={query}
              open={isOpen(id)}
              onToggle={() => onToggle(id)}
            />
          );
        })}
      </div>
    </section>
  );
}
