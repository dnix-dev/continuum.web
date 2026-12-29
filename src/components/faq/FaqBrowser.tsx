"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { FAQ_SECTIONS, faqId, searchFaq } from "@/lib/faq";
import { FaqChips } from "./FaqChips";
import { FaqEmpty } from "./FaqEmpty";
import { FaqSearch } from "./FaqSearch";
import { FaqSection } from "./FaqSection";

const flip = (set: ReadonlySet<string>, id: string) => {
  const next = new Set(set);
  if (!next.delete(id)) next.add(id);
  return next;
};

/** Up and Down move between the questions on show. */
function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!step) return;
  const buttons = [
    ...event.currentTarget.querySelectorAll<HTMLButtonElement>(
      "[data-question]",
    ),
  ];
  const at = buttons.indexOf(event.target as HTMLButtonElement);
  if (at === -1) return;
  event.preventDefault();
  buttons[(at + step + buttons.length) % buttons.length].focus();
}

/** The questions, with a search and a chip for each section. */
export function FaqBrowser() {
  const [query, setQuery] = useState("");
  const [section, setSection] = useState<string>();
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  // While searching, matches are open unless closed by hand.
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());

  const searching = query.trim() !== "";
  const found = searchFaq(query);
  const shown = found.filter(
    ({ heading, questions }) =>
      questions.length > 0 && (!section || heading === section),
  );
  const count = shown.reduce((sum, { questions }) => sum + questions.length, 0);

  // A link such as /faq#is-it-free opens that question.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    const exists = FAQ_SECTIONS.some(({ questions }) =>
      questions.some(({ question }) => faqId(question) === id),
    );
    if (!exists) return;
    const frame = requestAnimationFrame(() => {
      setOpened((now) => new Set(now).add(id));
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const isOpen = (id: string) => (searching ? !closed.has(id) : opened.has(id));

  const toggle = (id: string) => {
    if (!isOpen(id)) window.history.replaceState(null, "", `#${id}`);
    if (searching) setClosed((now) => flip(now, id));
    else setOpened((now) => flip(now, id));
  };

  const search = (words: string) => {
    setQuery(words);
    setClosed(new Set());
  };

  return (
    <>
      <FaqSearch value={query} onChange={search} />
      <FaqChips sections={found} selected={section} onSelect={setSection} />
      <p aria-live="polite" className="sr-only">
        {searching &&
          `${count} ${count === 1 ? "question" : "questions"} found`}
      </p>
      <div onKeyDown={moveFocus}>
        {shown.map((data) => (
          <FaqSection
            key={data.heading}
            data={data}
            query={query}
            isOpen={isOpen}
            onToggle={toggle}
          />
        ))}
      </div>
      {count === 0 && (
        <FaqEmpty
          query={query.trim()}
          onClear={() => {
            search("");
            setSection(undefined);
          }}
        />
      )}
    </>
  );
}
