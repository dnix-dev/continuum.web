"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { useRef, useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { useAuth } from "@/context/AuthProvider";
import { savesSettled } from "@/context/saveQueue";
import { deleteAccount, SignInAgain } from "@/lib/authActions";

const WORD = "DELETE";

/**
 * Asks for the password, or for a Google account the word DELETE, before the
 * account and everything in it is removed for good.
 */
export function DeleteAccountDialog({
  hasPassword,
  onClose,
}: {
  hasPassword: boolean;
  onClose: () => void;
}) {
  const { signOut } = useAuth();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [failure, setFailure] = useState("");
  const [stale, setStale] = useState(false);
  const [busy, setBusy] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setFailure("");
    const problem = hasPassword
      ? !value && "Enter your password."
      : value.trim() !== WORD && `Type ${WORD} to confirm.`;
    setError(problem || "");
    if (problem) return;
    setBusy(true);
    try {
      // A change still on its way shouldn't arrive after the account is gone.
      await savesSettled();
      await deleteAccount(hasPassword ? value : undefined);
      // A full load on purpose: it drops the account's data from memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/?deleted=1");
    } catch (reason) {
      if (reason instanceof SignInAgain) setStale(true);
      else setFailure((reason as Error).message);
      setBusy(false);
    }
  };

  return (
    <AlertDialog.Root open onOpenChange={(open) => !open && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-30 bg-backdrop" />
        <AlertDialog.Popup
          // Cancel takes focus, so Enter never deletes by accident.
          initialFocus={cancel}
          className="fixed top-1/2 left-1/2 z-30 flex max-h-[85dvh] w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-3 overflow-y-auto rounded-lg bg-raised p-5 shadow-lg"
        >
          <AlertDialog.Title className="text-title font-semibold">
            Delete your account?
          </AlertDialog.Title>
          <AlertDialog.Description className="text-secondary">
            This removes your profile, your library and all your progress, notes
            and uploaded pictures. It can&apos;t be undone.
          </AlertDialog.Description>
          {/* method="post" keeps a password out of the URL without JS. */}
          <form
            method="post"
            noValidate
            onSubmit={submit}
            className="flex flex-col gap-3"
          >
            {failure && (
              <p role="alert" className="text-caption text-danger">
                {failure}
              </p>
            )}
            {stale ? (
              <p role="alert">
                For your safety, sign in again first, then delete your account.
              </p>
            ) : hasPassword ? (
              <PasswordInput
                label="Your password"
                name="password"
                autoComplete="current-password"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                error={error}
              />
            ) : (
              <Field
                label={`Type ${WORD} to confirm`}
                autoComplete="off"
                autoCapitalize="characters"
                value={value}
                onChange={(event) => setValue(event.target.value)}
                error={error}
              />
            )}
            <div className="mt-2 flex flex-wrap justify-end gap-2">
              <Button ref={cancel} variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              {stale ? (
                <Button onClick={signOut}>Sign out and sign in again</Button>
              ) : (
                <Button type="submit" variant="danger" disabled={busy}>
                  {busy ? "Deleting…" : "Delete account"}
                </Button>
              )}
            </div>
          </form>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
