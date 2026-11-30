"use client";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { useView } from "@/context/ViewProvider";

export function EmptyView() {
  const { showView } = useView();

  return (
    <EmptyState
      title="Your library is empty"
      description="Add something you watch or read to start keeping your place."
      action={
        <Button onClick={() => showView({ name: "search" })}>Add media</Button>
      }
    />
  );
}
