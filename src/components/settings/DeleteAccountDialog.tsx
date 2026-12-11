"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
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
  const formId = useId();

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
    <Modal
      size="sm"
      alert
      title="Delete your account?"
      onClose={onClose}
      dismissible={!busy}
      // Cancel takes focus, so Enter never deletes by accident.
      initialFocus={cancel}
      footer={
        <>
          <Button
            ref={cancel}
            variant="soft"
            className={MODAL_BUTTON}
            onClick={onClose}
          >
            Cancel
          </Button>
          {stale ? (
            <Button className={MODAL_BUTTON} onClick={signOut}>
              Sign out and sign in again
            </Button>
          ) : (
            <Button
              type="submit"
              form={formId}
              variant="danger"
              className={`${MODAL_BUTTON} bg-pick text-on-pick`}
              disabled={busy}
            >
              {busy ? "Deleting…" : "Delete account"}
            </Button>
          )}
        </>
      }
    >
      <p>
        This removes your profile, your library and all your progress, notes and
        uploaded pictures. It can&apos;t be undone.
      </p>
      {/* method="post" keeps a password out of the URL without JS. */}
      <form
        id={formId}
        method="post"
        noValidate
        onSubmit={submit}
        className="mt-4 flex flex-col gap-3"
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
      </form>
    </Modal>
  );
}
