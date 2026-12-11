"use client";

import { useEffect, useRef } from "react";
import { loadLook, saveLookChoice } from "@/app/app/profileActions";
import { useAuth } from "@/context/AuthProvider";
import { useTheme } from "@/context/ThemeProvider";

/**
 * Keeps the theme on the account, so it follows the user to any browser. When
 * signed in, the account's saved choice wins; if it has none yet, this
 * browser's choice is saved to it. Later changes are saved as they happen.
 */
export function ThemeSync() {
  const { user } = useAuth();
  const { mode, accent, setMode, setAccent } = useTheme();
  const userId = user?.id;
  // What the account holds, once known.
  const saved = useRef<{ mode: string; accent: string } | null>(null);
  const latest = useRef({ mode, accent });

  useEffect(() => {
    latest.current = { mode, accent };
  }, [mode, accent]);

  // Signed in: fetch the account's choice once.
  useEffect(() => {
    saved.current = null;
    if (!userId) return;
    let stale = false;
    loadLook()
      .then((look) => {
        if (stale || !look) return;
        const next = {
          mode: look.mode ?? latest.current.mode,
          accent: look.accent ?? latest.current.accent,
        };
        saved.current = look.mode && look.accent ? next : null;
        if (look.mode) setMode(look.mode);
        if (look.accent) setAccent(look.accent);
        if (!saved.current) {
          // Nothing saved yet: this browser's choice becomes the account's.
          saved.current = next;
          void saveLookChoice(next.mode, next.accent);
        }
      })
      .catch(() => {});
    return () => {
      stale = true;
    };
    // setMode and setAccent only write the choice; they don't need watching.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // After that, save each change.
  useEffect(() => {
    const known = saved.current;
    if (!userId || !known) return;
    if (known.mode === mode && known.accent === accent) return;
    saved.current = { mode, accent };
    void saveLookChoice(mode, accent);
  }, [userId, mode, accent]);

  return null;
}
