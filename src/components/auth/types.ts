import type { User } from "@/types/media";

export type Busy = "form" | "google" | null;

export interface AuthFormProps {
  email: string;
  onEmailChange: (email: string) => void;
  busy: Busy;
  run: (source: Exclude<Busy, null>, action: () => Promise<User>) => void;
}
