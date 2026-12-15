"use client";

import { Combobox } from "@base-ui/react/combobox";
import { Select as Base } from "@base-ui/react/select";
import { useId, useState, type ReactNode } from "react";
import { useWide } from "@/hooks/useWide";
import { SelectSheet } from "./SelectSheet";
import { cn } from "@/lib/cn";
import { FieldLabel } from "./FieldLabel";
import { CheckIcon, ChevronDownIcon } from "./icons";
import { Marquee } from "@/components/ui/Marquee";

export interface SelectOption {
  value: string;
  label: string;
  icon?: ReactNode;
  /** Shown on the right, in tabular numbers. */
  count?: number;
  disabled?: boolean;
  /** In the accent, for the one that adds something ("+ Custom type…"). */
  tone?: "accent";
}

export interface SelectGroup {
  /** Left out, the group is only set off by its rule. */
  label?: string;
  options: SelectOption[];
}

/** Past this many options a menu gets a search box. */
const SEARCH_FROM = 30;

// The closed control: a soft fill like the top bar's search; open or focused it
// takes the accent ring.
const TRIGGER =
  "group inline-flex w-full items-center gap-2 rounded-md border border-transparent bg-hover px-3 text-left text-body text-primary transition-[background-color,border-color,box-shadow] duration-150 outline-none select-none hover:bg-selected data-popup-open:border-accent data-popup-open:bg-surface data-popup-open:shadow-(--shadow-field-focus) focus-visible:shadow-(--shadow-add-focus) data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-danger aria-invalid:data-popup-open:shadow-(--shadow-field-invalid) data-active:border-accent/25 data-active:bg-accent-soft data-active:text-accent-hover data-active:hover:bg-accent-soft data-active:data-popup-open:border-accent data-active:data-popup-open:bg-surface motion-reduce:transition-none";

const POPUP =
  "z-50 min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-md border border-border bg-surface p-1.5 shadow-(--shadow-pop) outline-none transition-[opacity,scale] duration-150 data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none";

// How tall a menu may grow: a scrolling 20rem, or 60% of a touch screen's
// height; or, for a short list, as tall as the room allows.
const POPUP_HEIGHT =
  "max-h-[min(20rem,var(--available-height))] [@media(pointer:coarse)]:max-h-[min(60dvh,var(--available-height))]";
const POPUP_FULL = "max-h-(--available-height)";

const ITEM =
  "flex min-h-9 cursor-default items-center gap-2.5 rounded-sm px-2.5 py-1.5 text-body outline-none select-none data-disabled:cursor-not-allowed data-disabled:text-muted data-highlighted:bg-hover data-selected:bg-accent-soft data-selected:font-semibold [@media(pointer:coarse)]:min-h-11";

const GROUP_LABEL =
  "px-2.5 pt-2 pb-1 text-caption font-bold tracking-[0.06em] text-muted uppercase";

/** One row: its icon, its words (up to two lines), its count and a tick. */
function Row({ option }: { option: SelectOption }) {
  return (
    <>
      {option.icon && (
        <span aria-hidden="true" className="shrink-0 text-secondary">
          {option.icon}
        </span>
      )}
      <span className="line-clamp-2 min-w-0 flex-1 break-words">
        {option.label}
      </span>
      {option.count !== undefined && (
        <span className="shrink-0 text-caption text-muted tabular-nums group-data-selected:font-bold group-data-selected:text-accent">
          {option.count}
        </span>
      )}
    </>
  );
}

function Tick() {
  return (
    <span className="size-4 shrink-0 text-accent [&_svg]:size-4">
      <CheckIcon />
    </span>
  );
}

interface Props {
  options?: SelectOption[];
  groups?: SelectGroup[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Sent with a form, as a native select's would be. */
  name?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  /** Shown, muted, while nothing is chosen. */
  placeholder?: string;
  /** Written above the control, as for a form field. */
  label?: string;
  /** A muted word inside the control before the value ("Type  All"). */
  prefix?: string;
  leadingIcon?: ReactNode;
  /** "lg" is as tall as the list / grid switch it sits beside; "field" is a form field. */
  size?: "md" | "sm" | "lg" | "field";
  /** Says "Optional" at the right of the label. */
  optional?: boolean;
  labelClassName?: string;
  fullWidth?: boolean;
  invalid?: boolean;
  /** A value too long for its space slides to its end and back; `false` cuts it with "…". */
  marquee?: boolean;
  /** Classes for the value's box, e.g. "min-[1025px]:sr-only" to show only the name there. */
  valueClassName?: string;
  /** Not at its default: tinted with the accent, so you can see what is filtering. */
  active?: boolean;
  /** On a phone, open the options as a bottom sheet in place of a menu. */
  sheet?: boolean;
  /** Show every option without a scrollbar, when there is room (a short list). */
  showAll?: boolean;
  autoFocus?: boolean;
  /** Names the control when no `label` is shown. */
  "aria-label"?: string;
  className?: string;
}

const flatten = (options: SelectOption[] = [], groups: SelectGroup[] = []) => [
  ...options,
  ...groups.flatMap((group) => group.options),
];

/**
 * The app's dropdown, in place of the browser's own. A soft closed control
 * like the search, a white menu with the accent on what is chosen (tint, bold
 * and a tick), keyboard and screen-reader support from Base UI, and the same
 * value sent with a form. A menu of more than 30 options has a search box.
 */
export function Select({
  options,
  groups,
  value,
  defaultValue,
  onValueChange,
  name,
  id,
  required,
  disabled,
  placeholder,
  label,
  prefix,
  marquee = true,
  valueClassName,
  leadingIcon,
  size = "md",
  optional,
  labelClassName,
  fullWidth = true,
  invalid,
  active,
  showAll,
  sheet,
  autoFocus,
  className,
  ...rest
}: Props) {
  const generated = useId();
  const labelId = `${generated}-label`;
  const all = flatten(options, groups);
  const searchable = all.length > SEARCH_FROM;
  const empty = all.length === 0;
  const text = all.find((one) => one.value === value)?.label;
  const form = size === "field";
  // A phone opens the options as a sheet, drawn here instead of Base UI's menu.
  const wide = useWide();
  const [sheetOpen, setSheetOpen] = useState(false);
  const phone = Boolean(sheet) && !wide && !searchable;

  const currentValue = (
    <Value
      placeholder={placeholder}
      searchable={searchable || phone}
      text={text}
    />
  );
  const trigger = (
    <span
      className={cn(
        "inline-flex min-w-0 flex-1 items-center gap-2",
        // A muted word before a bold value, like a filter label.
      )}
    >
      {leadingIcon && (
        <span
          aria-hidden="true"
          className="shrink-0 text-secondary group-data-active:text-accent-hover [&_svg]:size-4"
        >
          {leadingIcon}
        </span>
      )}
      {prefix && (
        <span className="shrink-0 text-secondary group-data-active:text-accent-hover/80">
          {prefix}
        </span>
      )}
      <span
        className={cn(
          "min-w-0 flex-1",
          prefix && "font-semibold",
          valueClassName,
        )}
      >
        {/* Filled in by the control; the placeholder is muted. */}
        {marquee ? (
          <Marquee>{currentValue}</Marquee>
        ) : (
          <span className="block truncate">{currentValue}</span>
        )}
      </span>
    </span>
  );

  const triggerClass = cn(
    TRIGGER,
    size === "sm"
      ? "h-8 rounded-sm"
      : size === "field"
        ? "h-[46px] rounded-[13px] px-3.5 text-[15px]"
        : size === "lg"
          ? "h-12 max-[1024px]:h-8 max-[1024px]:px-2.5 max-[1024px]:text-[13px]"
          : "h-10",
    !fullWidth && "w-auto",
  );
  const chevron = (
    <span
      aria-hidden="true"
      className="shrink-0 text-secondary transition-transform duration-150 group-data-active:text-accent-hover group-data-popup-open:rotate-180 group-data-popup-open:text-accent motion-reduce:transition-none [&_svg]:size-4"
    >
      <ChevronDownIcon />
    </span>
  );

  const labelText = label && (
    <FieldLabel
      as="span"
      id={labelId}
      optional={optional}
      required={required}
      className={labelClassName}
    >
      {label}
    </FieldLabel>
  );
  const common = {
    id,
    name,
    required,
    disabled,
  };
  const items = all.map(({ value: v, label: l }) => ({ value: v, label: l }));
  const hasValue = (value ?? defaultValue) !== undefined;

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col",
        // The gap is only between a label and its field. Without a label a
        // searchable list still holds an empty label element, and the gap
        // would push the field down.
        label && "gap-1.5",
        fullWidth && "w-full",
        className,
      )}
    >
      {phone ? (
        <>
          {label && labelText}
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={sheetOpen}
            aria-labelledby={label ? labelId : undefined}
            aria-label={label ? undefined : rest["aria-label"]}
            data-active={active || undefined}
            data-popup-open={sheetOpen || undefined}
            disabled={disabled}
            autoFocus={autoFocus}
            className={triggerClass}
            onClick={() => setSheetOpen(true)}
          >
            {trigger}
            {chevron}
          </button>
          {sheetOpen && (
            <SelectSheet
              title={label ?? rest["aria-label"] ?? "Options"}
              options={options}
              groups={groups}
              value={value}
              onSelect={(next) => {
                onValueChange?.(next);
                setSheetOpen(false);
              }}
              onClose={() => setSheetOpen(false)}
            />
          )}
        </>
      ) : searchable ? (
        <Combobox.Root
          items={items}
          {...common}
          value={hasValue ? (value ?? defaultValue ?? null) : undefined}
          onValueChange={(next) =>
            onValueChange?.((next as string | null) ?? "")
          }
        >
          <Combobox.Label render={<div />}>{labelText}</Combobox.Label>
          <Combobox.Trigger
            aria-invalid={invalid || undefined}
            data-active={active || undefined}
            aria-label={label ? undefined : rest["aria-label"]}
            autoFocus={autoFocus}
            className={triggerClass}
          >
            {trigger}
            {chevron}
          </Combobox.Trigger>
          <Combobox.Portal>
            <Combobox.Positioner sideOffset={6} align="start" className="z-50">
              <Combobox.Popup
                className={cn(
                  POPUP,
                  POPUP_HEIGHT,
                  "flex flex-col overflow-hidden",
                )}
                aria-label={label ?? rest["aria-label"] ?? "Options"}
              >
                <Combobox.Input
                  placeholder="Search"
                  aria-label="Search options"
                  className="mb-1.5 h-10 w-full shrink-0 rounded-sm border border-transparent bg-hover px-3 text-body outline-none placeholder:text-muted focus:border-accent focus:bg-surface focus:shadow-(--shadow-field-focus)"
                />
                <Combobox.Empty>
                  <p className="px-2.5 py-2 text-caption text-muted">
                    No matches
                  </p>
                </Combobox.Empty>
                <Combobox.List className="min-h-0 flex-1 overflow-y-auto">
                  {(item: { value: string; label: string }) => {
                    const option = all.find((one) => one.value === item.value)!;
                    return (
                      <Combobox.Item
                        key={option.value}
                        value={option.value}
                        disabled={option.disabled}
                        className={cn("group", ITEM)}
                      >
                        <Row option={option} />
                        <Combobox.ItemIndicator>
                          <Tick />
                        </Combobox.ItemIndicator>
                      </Combobox.Item>
                    );
                  }}
                </Combobox.List>
              </Combobox.Popup>
            </Combobox.Positioner>
          </Combobox.Portal>
        </Combobox.Root>
      ) : (
        <Base.Root
          items={items}
          {...common}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(next) =>
            onValueChange?.((next as string | null) ?? "")
          }
        >
          {label && <Base.Label render={<div />}>{labelText}</Base.Label>}
          <Base.Trigger
            aria-invalid={invalid || undefined}
            data-active={active || undefined}
            aria-label={label ? undefined : rest["aria-label"]}
            autoFocus={autoFocus}
            className={triggerClass}
          >
            {trigger}
            {chevron}
          </Base.Trigger>
          <Base.Portal>
            <Base.Positioner
              sideOffset={6}
              align="start"
              alignItemWithTrigger={false}
              className="z-50 outline-none"
            >
              <Base.Popup
                // Tall enough for all of them; only a short screen scrolls.
                className={cn(
                  POPUP,
                  showAll ? POPUP_FULL : POPUP_HEIGHT,
                  form && "rounded-[18px] p-1.5 shadow-(--shadow-pop)",
                )}
              >
                <Base.List>
                  {empty && (
                    <p className="px-2.5 py-2 text-caption text-muted">
                      No options
                    </p>
                  )}
                  {options?.map((option) => (
                    <Item key={option.value} option={option} form={form} />
                  ))}
                  {groups?.map((group, index) => (
                    <Base.Group
                      key={group.label ?? index}
                      className={cn(
                        index > 0 && "mt-1 border-t border-border pt-1",
                      )}
                    >
                      {group.label && (
                        <Base.GroupLabel
                          className={cn(
                            GROUP_LABEL,
                            form && "px-3 pt-2.5 text-[11.5px]",
                          )}
                        >
                          {group.label}
                        </Base.GroupLabel>
                      )}
                      {group.options.map((option) => (
                        <Item key={option.value} option={option} form={form} />
                      ))}
                    </Base.Group>
                  ))}
                </Base.List>
              </Base.Popup>
            </Base.Positioner>
          </Base.Portal>
        </Base.Root>
      )}
    </div>
  );
}

function Item({
  option,
  form = false,
}: {
  option: SelectOption;
  form?: boolean;
}) {
  return (
    <Base.Item
      value={option.value}
      disabled={option.disabled}
      label={option.label}
      className={cn(
        "group",
        ITEM,
        option.tone === "accent" && "font-semibold text-accent-hover",
        // The form look: 40px rows, 12px corners, the chosen one bold in the accent.
        form &&
          "min-h-10 rounded-[12px] px-3 text-[14.5px] data-selected:font-bold data-selected:text-accent-hover",
      )}
    >
      <Base.ItemText className="contents">
        <Row option={option} />
      </Base.ItemText>
      <Base.ItemIndicator>
        <Tick />
      </Base.ItemIndicator>
    </Base.Item>
  );
}

/** The chosen option's words, or the muted placeholder. */
function Value({
  placeholder,
  searchable,
  text,
}: {
  placeholder?: string;
  searchable: boolean;
  text?: string;
}) {
  if (searchable) {
    return text ? (
      <>{text}</>
    ) : (
      <span className="text-muted">{placeholder ?? ""}</span>
    );
  }
  return (
    <Base.Value
      placeholder={placeholder}
      className="data-placeholder:text-muted"
    />
  );
}
