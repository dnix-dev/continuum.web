"use client";

import { useEffect } from "react";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { takeImportNotice } from "@/lib/importNotice";

/** Says a shared group was added, on arriving in the app from its page. */
export function ImportedNotice() {
  const { show } = useToast();

  useEffect(() => {
    const notice = takeImportNotice();
    if (!notice) return;
    show({
      id: "group-imported",
      variant: "success",
      title: "Group added",
      description: `Imported “${notice.group}” from ${notice.sharer}`,
      duration: 6000,
    });
  }, [show]);

  return null;
}
