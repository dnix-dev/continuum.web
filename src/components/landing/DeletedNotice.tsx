"use client";

import { useEffect, useState } from "react";
import { NoticeBar } from "@/components/ui/NoticeBar";

/** Says the account is gone, on arriving here from deleting it. */
export function DeletedNotice() {
  const [shown, setShown] = useState(true);

  // So a reload or a shared address doesn't say it again.
  useEffect(() => {
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  return (
    <div className="fixed inset-x-4 bottom-4 z-20 mx-auto max-w-md">
      <NoticeBar
        message={shown ? "Your account was deleted." : undefined}
        onDismiss={() => setShown(false)}
      />
    </div>
  );
}
