"use client";

import { Popover } from "@base-ui/react/popover";
import { useRef, useState } from "react";
import { useWide } from "@/hooks/useWide";
import { ChevronDownIcon, LayersIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal/Modal";
import { cn } from "@/lib/cn";
import { GroupsList, type MemberGroup } from "./GroupsList";
import { Marquee } from "@/components/ui/Marquee";

/**
 * A title's groups, from a pill beside its type: a popover under the pill, or
 * a bottom sheet on a phone.
 */
export function GroupsPopup({
  title,
  groups,
  onOpen,
  onLeave,
  onAdd,
}: {
  title: string;
  groups: MemberGroup[];
  onOpen: (id: string) => void;
  onLeave?: (groupId: string) => void;
  onAdd?: () => void;
}) {
  const wide = useWide();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLElement>(null);
  const count = groups.length;
  const heading = count
    ? `In ${count} ${count === 1 ? "group" : "groups"}`
    : "Groups";

  const list = (
    <GroupsList
      firstRef={first}
      groups={groups}
      onOpen={(id) => {
        setOpen(false);
        onOpen(id);
      }}
      onLeave={
        onLeave &&
        ((group) => {
          onLeave(group.id);
          setMessage(`Left ${group.name}`);
        })
      }
      onAdd={
        onAdd &&
        (() => {
          setOpen(false);
          onAdd();
        })
      }
    />
  );

  const look = cn(
    "inline-flex h-7 items-center gap-1.5 rounded-full bg-surface pr-2.5 pl-1.5 text-[13px] font-semibold whitespace-nowrap text-primary shadow-[inset_0_0_0_1px_var(--border)] outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] max-[720px]:h-6 max-[720px]:gap-1 max-[720px]:pr-1 max-[720px]:pl-1.5 max-[720px]:text-xs",
    open && "shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)]",
  );
  const face = (
    <>
      <span
        aria-hidden="true"
        className="flex size-[18px] items-center justify-center rounded-full bg-(--cover-wash) text-accent-hover max-[720px]:hidden [&_svg]:size-3"
      >
        <LayersIcon />
      </span>
      Groups
      <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-(--cover-glow) px-1.5 text-[11.5px] font-bold text-accent-hover max-[720px]:h-3.5 max-[720px]:min-w-3.5 max-[720px]:px-1 max-[720px]:text-[10px]">
        {count}
      </span>
      <ChevronDownIcon />
    </>
  );
  const name = (
    <span className="max-w-[180px] min-w-0 text-[12.5px] font-normal text-muted">
      <Marquee>{title}</Marquee>
    </span>
  );

  return (
    <span className="inline-flex [&_button>svg]:size-3.5 max-[720px]:[&_button>svg]:size-3">
      {wide ? (
        <Popover.Root open={open} onOpenChange={setOpen} modal="trap-focus">
          <Popover.Trigger ref={trigger} className={look}>
            {face}
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Positioner
              side="bottom"
              align="start"
              sideOffset={10}
              arrowPadding={26}
              className="z-40"
            >
              <Popover.Popup
                initialFocus={first}
                finalFocus={trigger}
                className="w-[350px] max-w-[calc(100vw-1rem)] rounded-[18px] bg-raised p-1.5 shadow-(--shadow-popover) transition-[opacity,translate] duration-[120ms] outline-none data-ending-style:translate-y-1 data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none"
              >
                <Popover.Arrow className="-top-[5px] size-2.5 rotate-45 bg-raised" />
                <div className="flex items-center justify-between gap-3 px-2.5 pt-2.5 pb-2">
                  <Popover.Title className="text-xs font-bold tracking-[0.05em] text-muted uppercase">
                    {heading}
                  </Popover.Title>
                  {name}
                </div>
                {list}
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      ) : (
        <>
          <button
            ref={trigger}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className={look}
          >
            {face}
          </button>
          {open && (
            <Modal
              title={
                <span className="flex items-center justify-between gap-3">
                  <span className="text-[17px]">{heading}</span>
                  {name}
                </span>
              }
              onClose={() => setOpen(false)}
              initialFocus={first}
              finalFocus={trigger}
            >
              <div className="-mx-2 pb-[env(safe-area-inset-bottom)]">
                {list}
              </div>
            </Modal>
          )}
        </>
      )}
      <span role="status" className="sr-only">
        {message}
      </span>
    </span>
  );
}
