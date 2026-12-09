"use client";

import { BoldNames } from "@/components/ui/BoldNames";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { FILM_KINDS, filmKindDetails, type FilmKind } from "@/lib/filmKind";

/** Your own film for a collection: a title, a year, and what kind it is. */
export function CollectionFilmForm({
  collectionId,
  initialTitle,
  onCancel,
}: {
  collectionId: string;
  initialTitle: string;
  onCancel: () => void;
}) {
  const { library, addMovie } = useLibrary();
  const { show } = useToast();
  const { showView } = useView();
  const [title, setTitle] = useState(initialTitle);
  const [year, setYear] = useState("");
  const [kind, setKind] = useState<FilmKind>("movie");
  const [errors, setErrors] = useState<{ title?: string; year?: string }>({});
  const collection = library.find((item) => item.id === collectionId);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const name = title.trim();
    const next: typeof errors = {};
    if (!name) next.title = "Enter the film's title.";
    else if (
      collection?.entries.some(
        (entry) => entry.title.toLowerCase() === name.toLowerCase(),
      )
    ) {
      next.title = "That one is already in the collection.";
    }
    if (year && !(/^\d{4}$/.test(year) && +year >= 1880 && +year <= 2100)) {
      next.year = "Use a year from 1880 to 2100.";
    }
    setErrors(next);
    if (next.title || next.year) return;

    addMovie(collectionId, name, year || undefined, filmKindDetails(kind));
    show({
      variant: "success",
      title: "Added to collection",
      description: <BoldNames names={[name]} />,
    });
    showView({ name: "media", id: collectionId });
  };

  return (
    <form
      noValidate
      onSubmit={submit}
      aria-label="Add your own"
      className="flex flex-col gap-4 rounded-lg bg-surface p-4 shadow-sm sm:p-6"
    >
      <Field
        label="Title"
        maxLength={120}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        error={errors.title}
        autoFocus
      />
      <Field
        label="Year (optional)"
        inputMode="numeric"
        value={year}
        onChange={(event) => setYear(event.target.value.trim())}
        error={errors.year}
      />
      <div className="flex flex-col gap-2">
        <p className="text-caption font-medium">Add as</p>
        <SegmentedControl
          name="film-kind"
          options={FILM_KINDS}
          value={kind}
          onChange={setKind}
        />
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Back to search
        </Button>
        <Button type="submit">Add to collection</Button>
      </div>
    </form>
  );
}
