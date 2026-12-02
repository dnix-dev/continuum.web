"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { authClient } from "@/lib/authClient";
import { savesSettled } from "./saveQueue";
import type { User } from "@/types/media";

interface AuthContextValue {
  /** `undefined` until the server has answered, `null` when logged out. */
  user: User | null | undefined;
  signOut: () => void;
  /** Asks again, after the account changed. */
  refreshUser: () => Promise<unknown>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function leave() {
  await savesSettled();
  await authClient.signOut();
  // A full load drops the previous account's data from memory.
  // A full load on purpose: it drops the account's data from memory.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/");
}

const signOut = () => void leave();

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending, refetch } = authClient.useSession();
  const account = data?.user;
  const user = useMemo<User | null | undefined>(() => {
    if (account) {
      const { id, name, email, image, createdAt } = account;
      return {
        id,
        name,
        email,
        image: image ?? undefined,
        // A date, or text once it has crossed the wire.
        joinedAt: createdAt ? new Date(createdAt).getTime() : undefined,
      };
    }
    return isPending ? undefined : null;
  }, [account, isPending]);

  return (
    <AuthContext value={{ user, signOut, refreshUser: () => refetch() }}>
      {children}
    </AuthContext>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}

/**
 * A fixed signed-in user, for pictures of the app on public pages (the landing
 * page's dashboard). It signs nothing in and asks no server.
 */
export function StaticAuthProvider({
  user,
  children,
}: {
  user: User;
  children: ReactNode;
}) {
  return (
    <AuthContext
      value={{
        user,
        signOut: () => {},
        refreshUser: async () => {},
      }}
    >
      {children}
    </AuthContext>
  );
}
