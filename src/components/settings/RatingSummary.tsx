"use client";

import type { Ref } from "react";
import { RatingHeader, TINT } from "./RatingHeader";
import { StarsRead } from "./RatingStars";

/** What you rated, in one row, with a way back to the form. */
export function RatingSummary({
  stars,
  editRef,
  onEdit,
}: {
  stars: number;
  editRef: Ref<HTMLButtonElement>;
  onEdit: () => void;
}) {
  return (
    <section
      aria-label="Rate Continuum"
      className="grid grid-cols-1 gap-3.5 rounded-[20px] border border-border bg-surface px-4 py-[18px] sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-x-4 sm:px-6"
    >
      <RatingHeader
        subtitle={`You rated Continuum ${stars} of 5. Thank you!`}
      />
      <span className="[&_svg]:size-6 sm:[&_svg]:size-5">
        <StarsRead value={stars} size={20} />
      </span>
      <button ref={editRef} type="button" onClick={onEdit} className={TINT}>
        Edit rating
      </button>
    </section>
  );
}
