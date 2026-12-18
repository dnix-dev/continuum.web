"use client";

import { useEffect, useRef, useState } from "react";
import { loadAppRating } from "@/app/app/ratingActions";
import { useAuth } from "@/context/AuthProvider";
import { isDemoEmail } from "@/lib/demo";
import { forgetRate, wantsToRate } from "@/lib/rateIntent";
import { RatingForm } from "./RatingForm";
import { RatingSummary } from "./RatingSummary";
import { RatingThanks } from "./RatingThanks";

type Rating = { stars: number; message: string };
type Mode = "form" | "thanks" | "summary";

/**
 * Rating Continuum itself: stars and an optional message, for the people who
 * made it. One a person; nobody else sees it. A form until there is a rating,
 * then thanks for half a minute, then a row that opens the form again.
 */
export function AppRatingCard() {
  const { user } = useAuth();
  const [saved, setSaved] = useState<Rating | null>(null);
  const [mode, setMode] = useState<Mode | null>(null);
  // Edit rating puts focus on the stars; closing thanks puts it on Edit rating.
  const [focusStars, setFocusStars] = useState(false);
  const focusEdit = useRef(false);
  const edit = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let current = true;
    void loadAppRating().then((rating) => {
      if (!current) return;
      setSaved(rating);
      setMode(rating ? "summary" : "form");
    });
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (mode !== "summary" || !focusEdit.current) return;
    focusEdit.current = false;
    edit.current?.focus();
  }, [mode]);

  // Came here by way of Rate: bring the card into view, once.
  useEffect(() => {
    if (!mode || !wantsToRate()) return;
    forgetRate();
    card.current?.scrollIntoView({ block: "center" });
  }, [mode]);

  // Nothing until it is known, so the form never shows to someone who rated.
  if (!mode) return null;

  const openForm = () => {
    setFocusStars(true);
    setMode("form");
  };

  let content;
  if (mode === "thanks" && saved) {
    content = (
      <RatingThanks
        stars={saved.stars}
        onEdit={openForm}
        onClose={(by) => {
          if (by === "person") focusEdit.current = true;
          setMode("summary");
        }}
      />
    );
  } else if (mode === "summary" && saved) {
    content = (
      <RatingSummary stars={saved.stars} editRef={edit} onEdit={openForm} />
    );
  } else {
    content = (
      <RatingForm
        // A fresh form for each time it opens, from what is saved.
        key={saved ? `${saved.stars}:${saved.message}` : "new"}
        initial={saved}
        demo={isDemoEmail(user?.email ?? "")}
        focusStars={focusStars}
        onSaved={(rating) => {
          setSaved(rating);
          setFocusStars(false);
          setMode("thanks");
        }}
        onRemoved={() => {
          setSaved(null);
          setFocusStars(false);
          setMode("form");
        }}
        onCancel={() => setMode("summary")}
      />
    );
  }
  return <div ref={card}>{content}</div>;
}
