import type { Metadata } from "next";
import { pageMeta } from "@/lib/pageMeta";
import { InfoPage, Section } from "@/components/info/InfoPage";
import { Question } from "@/components/info/Question";
import { DEMO_HOURS } from "@/lib/demo";
import { SUPPORT_EMAIL, SUPPORT_LINK } from "@/lib/support";

const DESCRIPTION =
  "Answers about saving titles for later, sharing lists, progress, the demo and backups.";

export const metadata: Metadata = pageMeta({
  title: "FAQ · Continuum",
  description: DESCRIPTION,
  path: "/faq",
});

const SECTIONS = [
  {
    heading: "The basics",
    questions: [
      {
        question: "What is Continuum?",
        answer:
          "It remembers where you left off in TV series, movies, anime, manga, manhwa, manhua and novels, including what you have finished.",
      },
      {
        question: "Can I watch or read on Continuum?",
        answer:
          "No. It only tracks your progress. You can save a link to where you watch or read each title.",
      },
      { question: "Is it free?", answer: "Yes, it is free to use." },
    ],
  },
  {
    heading: "Saving and sharing",
    questions: [
      {
        question: "How do I save a movie to watch later?",
        answer:
          "Open Add, type at least three characters and add the movie to your library. It stays as Not started until you mark it watched or save the minute you stopped at.",
      },
      {
        question: "How do I share a list with friends?",
        answer:
          "Put the titles in a group, open Share on the group and send the link. Your friends need to sign in to open it, and they can copy the group to their own library.",
      },
      {
        question: "Can others see my progress or notes?",
        answer:
          "No. People who open your shared group never see your progress or notes.",
      },
    ],
  },
  {
    heading: "Demo and backups",
    questions: [
      {
        question: "Why is my demo library gone?",
        answer: `The demo is temporary and lasts ${DEMO_HOURS} hours. After that its library is removed, along with anything you added.`,
      },
      {
        question: "How do I keep what I added in the demo?",
        answer:
          "Download a backup in Settings → Backup, create an account, then restore the file there. A new account starts empty.",
      },
    ],
  },
  {
    heading: "Fixing things",
    questions: [
      {
        question: "A new chapter or episode is missing. What do I do?",
        answer:
          "Press Check updates on the title. If the source does not list it yet, add it yourself from the list’s add button.",
      },
      {
        question: "Why do I see fewer chapters than are out?",
        answer:
          "You may have entered a lower number of published chapters when adding it. The extra ones are only hidden. To bring them back, choose Show all in the note under Chapters.",
      },
      {
        question:
          "I deleted an episode or chapter by mistake. Can I get it back?",
        answer:
          "Use Undo straight away. Later, if it came from the source, you can restore it from the deleted strip or the collection card, and your progress comes back with it. One you typed in yourself has to be added again.",
      },
      {
        question: "I deleted a whole title. Can I get it back?",
        answer:
          "Yes. You can add it again, but your progress starts over. To get your progress back, restore a backup made before you deleted it. If you connected Google Drive in Settings, it backs up automatically every day. It keeps only the latest copy, so restore from it before the next backup replaces it.",
      },
    ],
  },
];

export default function Faq() {
  return (
    <InfoPage title="Frequently asked questions" intro={DESCRIPTION}>
      {SECTIONS.map(({ heading, questions }) => (
        <Section key={heading} heading={heading}>
          <div className="flex flex-col gap-2">
            {questions.map(({ question, answer }) => (
              <Question key={question} question={question}>
                {answer}
              </Question>
            ))}
          </div>
        </Section>
      ))}
      <Section heading="Still stuck?">
        <p>
          Write to{" "}
          <a
            href={SUPPORT_LINK}
            className="rounded-sm break-all text-accent underline underline-offset-2"
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </Section>
    </InfoPage>
  );
}
