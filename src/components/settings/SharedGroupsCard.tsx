"use client";

import { useEffect, useState } from "react";
import {
  loadShowSharedGroups,
  saveShowSharedGroups,
} from "@/app/app/profileActions";
import { Switch } from "@/components/ui/Switch";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { UsersIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { PanelText, SettingsPanel } from "./SettingsPanel";

/** Whether groups other people share show when adding titles. On by default. */
export function SharedGroupsCard() {
  // `null` until the saved choice has loaded.
  const [on, setOn] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const { show } = useToast();

  useEffect(() => {
    void loadShowSharedGroups().then((value) => setOn(value ?? true));
  }, []);

  const toggle = async () => {
    if (on === null) return;
    const next = !on;
    setOn(next);
    setFailed(false);
    const saved = await saveShowSharedGroups(next);
    if (!saved) {
      setOn(!next);
      setFailed(true);
    } else
      show({
        variant: "success",
        title: "Saved",
        description: next
          ? "Shared groups show when you add titles."
          : "Shared groups are hidden when you add titles.",
      });
  };

  return (
    <SettingsPanel
      id="shared-groups"
      icon={<UsersIcon />}
      title="Shared groups"
      asideClassName="col-start-3 row-start-1 flex items-center gap-2.5 self-center @min-[500px]:row-span-2"
      aside={
        <>
          {on !== null && (
            <span
              aria-hidden="true"
              className={cn(
                "text-[13px] font-semibold",
                on ? "text-accent" : "text-muted",
              )}
            >
              {on ? "On" : "Off"}
            </span>
          )}
          <Switch
            checked={on === true}
            onCheckedChange={toggle}
            disabled={on === null}
            aria-labelledby="shared-groups"
            // A size up from the usual switch: 48 by 28.
            className="h-7 w-12 focus-visible:shadow-[0_0_0_3px_var(--ring)] [&>span]:size-[22px] [&[aria-checked=true]>span]:translate-x-5"
          />
        </>
      }
    >
      <PanelText>
        See groups shared by other users when you add titles, and as suggestions
        on an empty dashboard. Turn this off to hide them. Your own sharing
        isn&apos;t affected.
      </PanelText>
      {failed && (
        <p role="alert" className="mt-2 text-[0.84375rem] text-danger">
          That couldn&apos;t be saved. Try again.
        </p>
      )}
    </SettingsPanel>
  );
}
