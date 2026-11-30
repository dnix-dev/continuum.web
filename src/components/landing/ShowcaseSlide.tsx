import { Poster } from "@/components/media/Poster";
import { typeLabel } from "@/lib/mediaTypes";
import type { ShowcaseSample } from "./showcaseSamples";

export function ShowcaseSlide({ sample }: { sample: ShowcaseSample }) {
  return (
    <div className="flex h-full items-center gap-4 rounded-lg bg-surface p-4 shadow-md lg:gap-6 lg:p-6">
      <Poster
        id={sample.id}
        title={sample.title}
        className="w-24 rounded-md text-large-title lg:w-48"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div>
          <p className="text-title font-semibold text-balance">
            {sample.title}
          </p>
          <p className="text-caption text-secondary">
            {typeLabel(sample.type)} · {sample.year}
          </p>
        </div>
        <div className="rounded-md bg-accent-soft p-3">
          <p className="text-caption text-secondary">{sample.progressLabel}</p>
          <p className="font-medium">{sample.progress}</p>
        </div>
      </div>
    </div>
  );
}
