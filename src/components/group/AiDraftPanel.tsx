"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import {
  CheckIcon,
  CopyIcon,
  ExternalIcon,
  InfoIcon,
  PasteIcon,
  SparkleIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/** Google Search's AI Mode (`udm=50`), with the request already typed in. */
const AI_MODE_URL = "https://www.google.com/search?udm=50&q=";

const FOCUS = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";
const BUTTON = cn(
  "mt-auto flex h-11 w-full items-center justify-center gap-2 rounded-[12px] px-3 text-[13.5px] font-semibold [&_svg]:size-4 [&_svg]:shrink-0",
  FOCUS,
);
const TINTED =
  "bg-(--soft) text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)]";
const LINK = cn(
  "flex h-7 items-center gap-1 rounded-[8px] px-1.5 font-semibold text-accent-hover hover:bg-(--soft) disabled:opacity-60 [&_svg]:size-3.5",
  FOCUS,
);

/** One of the three steps: its number, or a tick once it is done. */
function Step({
  number,
  title,
  text,
  badge,
  ringed,
  children,
}: {
  number: number;
  title: string;
  text: string;
  badge: "idle" | "active" | "done";
  /** The step to do now. */
  ringed?: boolean;
  children?: ReactNode;
}) {
  return (
    <li
      aria-current={ringed ? "step" : undefined}
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-[14px] p-3 transition-shadow duration-(--dur-fast) motion-reduce:transition-none",
        badge === "done"
          ? "bg-[color-mix(in_srgb,var(--follow-bg)_35%,var(--surface))]"
          : "bg-surface",
        ringed
          ? "shadow-[0_0_0_2px_var(--accent),0_8px_20px_-10px_var(--glow)]"
          : "shadow-[0_0_0_1px_var(--border)]",
      )}
    >
      <p className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold [&_svg]:size-3",
            badge === "active" && "bg-accent text-on-accent",
            badge === "idle" && "bg-selected text-secondary",
            badge === "done" && "bg-(--follow-bg) text-(--follow-text)",
          )}
        >
          {badge === "done" ? <CheckIcon /> : number}
        </span>
        <span className="text-[13.5px] font-bold text-primary">
          {title}
          {badge === "done" && <span className="sr-only"> (done)</span>}
        </span>
      </p>
      <p className="text-[12px] leading-[1.45] text-secondary">{text}</p>
      {children}
    </li>
  );
}

/**
 * The optional way to have Google's AI Mode write the description: ask it,
 * copy its reply, paste it here. Which step they are on is only remembered
 * while this is open.
 */
export function AiDraftPanel({
  request,
  onPaste,
  onTemplate,
  writing,
}: {
  /** The words the AI is asked, from the group's name and titles. */
  request: string;
  /** Puts an answer in the box. */
  onPaste: (text: string) => void;
  /** The quick suggestion, made on this device. */
  onTemplate?: () => void;
  writing: boolean;
}) {
  const [asked, setAsked] = useState(false);
  const [copy, setCopy] = useState<"copied" | "failed">();
  const [trouble, setTrouble] = useState<"blocked" | "empty">();
  const titleId = useId();
  const fallbackId = useId();

  useEffect(() => {
    if (copy !== "copied") return;
    const timer = window.setTimeout(() => setCopy(undefined), 2_500);
    return () => window.clearTimeout(timer);
  }, [copy]);

  const copyRequest = async () => {
    try {
      await navigator.clipboard.writeText(request);
      setCopy("copied");
      setAsked(true);
    } catch {
      setCopy("failed");
    }
  };

  const paste = async () => {
    if (!asked) return;
    let text: string;
    try {
      text = (await navigator.clipboard.readText())
        .trim()
        .replace(/^["“]|["”]$/g, "");
    } catch {
      return setTrouble("blocked");
    }
    // Still holding the request itself: there is no answer to paste yet.
    if (!text || request.startsWith(text)) return setTrouble("empty");
    setTrouble(undefined);
    setAsked(false);
    onPaste(text);
  };

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-3.5 rounded-[16px] bg-tint p-3.5 shadow-[inset_0_0_0_1px_var(--border)]"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-4"
        >
          <SparkleIcon />
        </span>
        <div className="min-w-0">
          <h3 id={titleId} className="text-[14px] font-bold text-primary">
            Draft it with Google AI Mode
          </h3>
          <p className="text-[12.5px] leading-snug text-secondary">
            Optional. It writes a friendly description from your group name and
            titles. You can edit it before saving.
          </p>
        </div>
      </div>

      <ol className="grid grid-cols-3 gap-2.5 @max-[520px]:grid-cols-1">
        <Step
          number={1}
          title="Ask Google AI Mode"
          text="Opens in a new tab with your group name and titles in the search."
          badge={asked ? "done" : "active"}
          ringed={!asked}
        >
          <a
            href={`${AI_MODE_URL}${encodeURIComponent(request)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${asked ? "Open again" : "Open Google AI Mode"} (opens in a new tab)`}
            onClick={() => {
              setAsked(true);
              setTrouble(undefined);
            }}
            className={cn(
              BUTTON,
              asked
                ? "bg-surface text-primary shadow-[inset_0_0_0_1px_var(--border)] hover:bg-hover"
                : TINTED,
            )}
          >
            {!asked && <SparkleIcon />}
            {asked ? "Open again" : "Open Google AI Mode"}
            <ExternalIcon />
          </a>
        </Step>
        <Step
          number={2}
          title="Copy its reply"
          text="Select the description it writes and copy it."
          badge={asked ? "active" : "idle"}
        >
          {asked && (
            <p className="mt-auto flex items-start gap-1.5 text-[12px] font-semibold text-accent-hover [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0">
              <InfoIcon />
              Copy it, then come back here.
            </p>
          )}
        </Step>
        <Step
          number={3}
          title="Paste it here"
          text="We’ll put it in the box above. Nothing is saved until you press Save."
          badge="idle"
          ringed={asked}
        >
          <button
            type="button"
            aria-disabled={!asked}
            onClick={() => void paste()}
            className={cn(
              BUTTON,
              asked ? TINTED : "cursor-not-allowed bg-hover text-muted",
            )}
          >
            <PasteIcon />
            Paste answer
          </button>
          {trouble && (
            <p
              role="alert"
              className="flex items-start gap-1.5 text-[12px] font-semibold text-danger [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0"
            >
              <InfoIcon />
              {trouble === "blocked"
                ? "Couldn’t read the clipboard. Paste the text into the box above instead."
                : "Nothing to paste yet. Copy the reply first."}
            </p>
          )}
        </Step>
      </ol>

      {copy === "failed" && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={fallbackId} className="text-[12px] text-secondary">
            Copying isn’t allowed here. Select this text and copy it, then paste
            it into your AI.
          </label>
          <textarea
            id={fallbackId}
            readOnly
            rows={4}
            value={request}
            onFocus={(event) => event.currentTarget.select()}
            onCopy={() => setAsked(true)}
            className="block w-full resize-none rounded-[12px] bg-surface px-3 py-2.5 text-[12.5px] leading-[1.5] text-primary shadow-[inset_0_0_0_1px_var(--field-border)] outline-none focus:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_3px_var(--ring)]"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-secondary">
        <span>Prefer another AI?</span>
        <button
          type="button"
          onClick={() => void copyRequest()}
          className={LINK}
        >
          {copy === "copied" ? <CheckIcon /> : <CopyIcon />}
          {copy === "copied" ? "Copied" : "Copy request"}
        </button>
        <span role="status" className="sr-only">
          {copy === "copied" ? "Request copied" : ""}
        </span>
        {onTemplate && (
          <>
            <span aria-hidden="true" className="@max-[520px]:hidden">
              ·
            </span>
            <button
              type="button"
              disabled={writing}
              onClick={onTemplate}
              className={LINK}
            >
              {writing ? "Writing…" : "Use a quick template"}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
