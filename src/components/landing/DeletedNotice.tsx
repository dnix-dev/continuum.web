"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ui/toast/ToastProvider";

/** Says the account is gone, on arriving here from deleting it. */
export function DeletedNotice() {
  const { show } = useToast();

  useEffect(() => {
    // So a reload or a shared address doesn't say it again.
    window.history.replaceState(null, "", window.location.pathname);
    show({
      id: "account-deleted",
      variant: "info",
      title: "Your account was deleted",
      duration: 6000,
    });
  }, [show]);

  return null;
}
