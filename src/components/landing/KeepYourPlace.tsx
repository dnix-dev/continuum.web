import { DownloadIcon, TvOffIcon } from "@/components/ui/icons";
import { InfoCard } from "./InfoCard";
import { SectionHeading } from "./SectionHeading";

const REASONS = [
  {
    icon: <TvOffIcon />,
    title: "Removed from your streaming service?",
    text: "You were halfway through, and months later it's gone from the platform. Your progress is saved here, not there, so when you find it again you know where to pick up.",
  },
  {
    icon: <DownloadIcon />,
    title: "Watching or reading downloads?",
    text: "Saved files don't always remember where you stopped. Tick off each episode or chapter and you'll always know the last one you finished.",
  },
];

/** Why keep your place here rather than where you watch or read. */
export function KeepYourPlace() {
  return (
    <section
      aria-labelledby="keep-your-place"
      className="mx-auto w-full max-w-[1160px]"
    >
      <SectionHeading id="keep-your-place">
        Your place stays with you
      </SectionHeading>
      <ul className="mt-10 grid gap-6 md:grid-cols-2">
        {REASONS.map((reason) => (
          <li key={reason.title}>
            <InfoCard icon={reason.icon} title={reason.title}>
              {reason.text}
            </InfoCard>
          </li>
        ))}
      </ul>
    </section>
  );
}
