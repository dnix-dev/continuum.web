export type Busy = "form" | "google" | null;

export interface AuthFormProps {
  email: string;
  onEmailChange: (email: string) => void;
  busy: Busy;
  /** Opens "Forgot password?"; only the sign-in form has it. */
  onForgot?: () => void;
  /** An action may answer `"confirm"`: a link was sent, and nobody is signed in. */
  run: (
    source: Exclude<Busy, null>,
    action: () => Promise<void | "confirm">,
  ) => void;
}
