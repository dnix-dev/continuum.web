import { useState } from "react";
import { savePosterChoice, savePosterUpload } from "@/app/app/posterActions";
import { useLibrary } from "@/context/LibraryProvider";
import { savesSettled } from "@/context/saveQueue";
import { shrinkToPoster } from "@/lib/shrinkImage";

/** Uploading, choosing and resetting one title's poster. */
export function usePosterChange(itemId: string, onDone: () => void) {
  const { showPoster } = useLibrary();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (
    send: () => Promise<{ posterUrl: string | null } | null>,
    own: boolean,
    failure: string,
  ) => {
    setBusy(true);
    setError("");
    try {
      // A title added a moment ago may still be on its way to the server.
      await savesSettled();
      const result = await send();
      if (!result) throw new Error("not saved");
      showPoster(itemId, result.posterUrl ?? undefined, own);
      onDone();
    } catch {
      setError(failure);
    }
    setBusy(false);
  };

  return {
    busy,
    error,
    upload: (file: File) =>
      run(
        async () => {
          const form = new FormData();
          form.set("itemId", itemId);
          form.set("file", await shrinkToPoster(file), "poster.jpg");
          return savePosterUpload(form);
        },
        true,
        "That picture couldn't be used. Try a JPEG or PNG.",
      ),
    choose: (url: string) =>
      run(
        () => savePosterChoice(itemId, url),
        true,
        "Couldn't save that poster. Try again.",
      ),
    reset: () =>
      run(
        () => savePosterChoice(itemId, null),
        false,
        "Couldn't reset the poster. Try again.",
      ),
  };
}
