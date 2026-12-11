export type Busy = "form" | "google" | null;

export interface AuthFormProps {
  email: string;
  onEmailChange: (email: string) => void;
  busy: Busy;
  /** An action may answer `"confirm"`: a link was sent, and nobody is signed in. */
  run: (
    source: Exclude<Busy, null>,
    action: () => Promise<void | "confirm">,
  ) => void;
}
