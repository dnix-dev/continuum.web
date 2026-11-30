"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { authClient } from "@/lib/authClient";
import type { User } from "@/types/media";

interface AuthContextValue {
  /** `undefined` until the server has answered, `null` when logged out. */
  user: User | null | undefined;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const signOut = () => void authClient.signOut();

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending } = authClient.useSession();
  const account = data?.user;
  const user = useMemo<User | null | undefined>(() => {
    if (account) {
      const { id, name, email, image } = account;
      return { id, name, email, image: image ?? undefined };
    }
    return isPending ? undefined : null;
  }, [account, isPending]);

  return <AuthContext value={{ user, signOut }}>{children}</AuthContext>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
