import { useState } from "react";
import { saveAvatarChoice, saveAvatarUpload } from "@/app/app/profileActions";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useAuth } from "@/context/AuthProvider";
import { shrinkToAvatar } from "@/lib/shrinkImage";

/** Choosing, uploading and removing the profile picture. */
export function useAvatarChange(onDone: () => void) {
  const { refreshUser } = useAuth();
  const { show } = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (
    send: () => Promise<boolean>,
    failure: string,
    saved: string,
  ) => {
    setBusy(true);
    setError("");
    try {
      if (!(await send())) throw new Error("not saved");
      await refreshUser();
      show({ variant: "success", title: saved });
      onDone();
    } catch {
      setError(failure);
    }
    setBusy(false);
  };

  return {
    busy,
    error,
    /** `null` removes the picture. */
    choose: (preset: string | null) =>
      run(
        () => saveAvatarChoice(preset),
        "Couldn't save that picture. Try again.",
        preset === null ? "Picture removed" : "Picture saved",
      ),
    upload: (file: File) =>
      run(
        async () => {
          const form = new FormData();
          form.set("file", await shrinkToAvatar(file), "avatar.jpg");
          return saveAvatarUpload(form);
        },
        "That picture couldn't be used. Try a JPEG or PNG.",
        "Picture saved",
      ),
  };
}
