"use client";

import { SharedPresets } from "@/components/home/SharedPresets";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useView } from "@/context/ViewProvider";

export function EmptyView() {
  const { showView } = useView();

  return (
    <div className="flex w-full flex-col gap-10">
      <EmptyState
        title="Your library is empty"
        description="Add something you watch or read to start keeping your place."
        action={
          <Button onClick={() => showView({ name: "search" })}>
            Add media
          </Button>
        }
      />
      <SharedPresets />
    </div>
  );
}
