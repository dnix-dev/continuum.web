"use client";

import { useEffect } from "react";
import { BoldNames } from "@/components/ui/BoldNames";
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
      description: (
        <>
          Imported “<BoldNames names={[notice.group]} />” from{" "}
          <BoldNames names={[notice.sharer]} />
        </>
      ),
      duration: 6000,
    });
  }, [show]);

  return null;
}
