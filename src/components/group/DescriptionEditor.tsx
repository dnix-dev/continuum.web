"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { VisibilityPill } from "@/components/group/DescriptionCard";
import { Button } from "@/components/ui/Button";
import {
  CheckIcon,
  CopyIcon,
  InfoIcon,
  SparkleIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import {
  aiRequest,
  suggestDescription,
  type BlurbOrder,
  type BlurbTitle,
} from "@/lib/groupBlurb";
import { onDeviceReady, writeOnDevice } from "@/lib/onDeviceAi";

export const DESCRIPTION_MAX = 500;
/** From here the counter turns amber. */
const NEAR = 450;
/** About twelve lines of text and the field's padding, then the box scrolls. */
const MAX_GROW = 316;

const RING = 18;
const STROKE = 2.4;
const RADIUS = (RING - STROKE) / 2;
const CIRCLE = 2 * Math.PI * RADIUS;

/** Chats that open with the request already typed in (`?q=`). */
const AI_CHATS = [
  // udm=50 is Google Search's AI Mode.
  { name: "AI Mode", url: "https://www.google.com/search?udm=50&q=" },
];

/** "223 / 500" with a ring that fills as the text grows. */
function Counter({ length, id }: { length: number; id: string }) {
  const full = length >= DESCRIPTION_MAX;
  const near = length >= NEAR && !full;
  return (
    <p
      id={id}
      className={cn(
        "flex items-center gap-1.5 text-[12.5px] font-semibold text-muted tabular-nums",
        near && "text-(--warn-text)",
        full && "text-danger",
      )}
    >
      <svg
        aria-hidden="true"
        width={RING}
        height={RING}
        viewBox={`0 0 ${RING} ${RING}`}
        className="-rotate-90"
      >
        <circle
          cx={RING / 2}
          cy={RING / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          className="stroke-selected"
        />
        <circle
          cx={RING / 2}
          cy={RING / 2}
          r={RADIUS}
          fill="none"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${(CIRCLE * Math.min(length, DESCRIPTION_MAX)) / DESCRIPTION_MAX} ${CIRCLE}`}
          className={cn(
            "stroke-accent",
            near && "stroke-(--warn-dot)",
            full && "stroke-danger",
          )}
        />
      </svg>
      {near
        ? `${DESCRIPTION_MAX - length} left · ${length} / ${DESCRIPTION_MAX}`
        : `${length} / ${DESCRIPTION_MAX}`}
    </p>
  );
}

/**
 * The form for writing a group's description. It holds no state of its own
 * beyond what it draws: the words, whether they changed, and what to do on
 * Save and Cancel are the caller's.
 */
export function DescriptionEditor({
  draft,
  onChange,
  changed,
  onSave,
  onCancel,
  shared = false,
  suggest,
}: {
  draft: string;
  /** Shared with other people: only then is "who sees it" said. */
  shared?: boolean;
  onChange: (next: string) => void;
  changed: boolean;
  onSave: () => void;
  onCancel: () => void;
  /** The group, so a description can be suggested from what is in it. */
  suggest?: { name: string; titles: BlurbTitle[]; order?: BlurbOrder };
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  // Suggesting: how many tries so far, what was there before the last one (to
  // bring back), and whether the on-device model is writing.
  const [tries, setTries] = useState(0);
  const [before, setBefore] = useState<string>();
  const [writing, setWriting] = useState(false);
  const [said, setSaid] = useState("");
  // The request for the person's own AI: copied, or shown to copy by hand.
  const [request, setRequest] = useState<
    "copied" | "failed" | "opened" | "nopaste"
  >();
  // The "Copied" note leaves on its own after five seconds.
  useEffect(() => {
    if (request !== "copied") return;
    const timer = window.setTimeout(() => setRequest(undefined), 5_000);
    return () => window.clearTimeout(timer);
  }, [request]);
  // Pasting an answer waits until an AI has been asked for one.
  const [asked, setAsked] = useState(false);
  const copyRequest = async () => {
    if (!suggest) return;
    setAsked(true);
    try {
      await navigator.clipboard.writeText(
        aiRequest(suggest.name, suggest.titles, suggest.order),
      );
      setRequest("copied");
    } catch {
      setRequest("failed");
    }
  };
  // An answer copied from an AI takes the place of what is in the box; Undo
  // brings the old words back.
  const paste = async () => {
    let text = "";
    try {
      text = (await navigator.clipboard.readText())
        .trim()
        .replace(/^["“]|["”]$/g, "")
        .slice(0, DESCRIPTION_MAX);
      // Still holding the request itself: there is no answer to paste yet.
      const sent =
        suggest && aiRequest(suggest.name, suggest.titles, suggest.order);
      if (sent?.startsWith(text)) text = "";
    } catch {
      // Not allowed here, or refused: said below.
    }
    if (text) {
      setBefore(draft);
      onChange(text);
      setRequest(undefined);
      setSaid("Pasted. Check it, then save.");
    } else {
      setRequest("nopaste");
    }
    field.current?.focus();
  };
  // Whether the browser's own AI is on this device, ready to write.
  const [aiReady, setAiReady] = useState(false);
  useEffect(() => {
    let current = true;
    void onDeviceReady().then((ready) => current && setAiReady(ready));
    return () => {
      current = false;
    };
  }, []);
  // The last suggestion and where it came from; the note under the box shows
  // while the words are still exactly those.
  const [suggested, setSuggested] = useState<{
    text: string;
    ai: boolean;
  }>();
  const fieldId = useId();
  const titleId = useId();
  const helpId = useId();
  const countId = useId();
  const noteId = useId();
  const requestId = useId();
  const pillId = useId();

  const suggestOne = async () => {
    if (!suggest || writing) return;
    const attempt = tries;
    setTries(tries + 1);
    setBefore(draft);
    setSaid("");
    let text: string | null = null;
    let ai = false;
    // The browser's own model, only when it is already on the device.
    if (await onDeviceReady()) {
      setWriting(true);
      text = await writeOnDevice(suggest.name, suggest.titles, suggest.order);
      setWriting(false);
      ai = Boolean(text);
    }
    // Otherwise, or if it had nothing, words from what is in the group.
    text ||= suggestDescription(
      suggest.name,
      suggest.titles,
      attempt,
      suggest.order,
    );
    if (!text) return;
    setSuggested({ text, ai });
    onChange(text);
    setSaid("A description was suggested. Edit it, then save.");
    field.current?.focus();
  };

  // The box grows with its text, then scrolls.
  useLayoutEffect(() => {
    const el = field.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_GROW)}px`;
  }, [draft]);

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      onSave();
    }
  };

  // Said once when the limit comes near and once when it is reached, not on
  // every key between.
  const notice =
    draft.length === NEAR
      ? `${DESCRIPTION_MAX - NEAR} characters left`
      : draft.length === DESCRIPTION_MAX
        ? "Character limit reached"
        : "";

  return (
    <div className="@container">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
        className="flex flex-col gap-3.5 rounded-[20px] border border-border bg-surface p-4 shadow-(--shadow-info) @max-[520px]:gap-3 @max-[520px]:p-3.5"
      >
        {/* Who, what and for whom. */}
        <div className="flex flex-wrap items-center gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-5"
          >
            <InfoIcon />
          </span>
          <div className="min-w-0 flex-1">
            <label
              id={titleId}
              htmlFor={fieldId}
              className="block text-[16px] leading-snug font-bold text-primary"
            >
              About this group
            </label>
            <p id={helpId} className="text-[13px] text-secondary">
              Tell people what this group is about.
            </p>
          </div>
          {shared && (
            <span className="flex @max-[520px]:order-last @max-[520px]:basis-full">
              <VisibilityPill
                id={pillId}
                className="max-[570.98px]:h-[18px] max-[570.98px]:gap-1 max-[570.98px]:px-1.5 max-[570.98px]:text-[10px] max-[570.98px]:[&_svg]:size-2.5!"
              />
            </span>
          )}
        </div>

        <textarea
          ref={field}
          id={fieldId}
          autoFocus
          value={draft}
          maxLength={DESCRIPTION_MAX}
          rows={3}
          placeholder="Describe what this group is, who it's for, or how to use it…"
          aria-labelledby={titleId}
          aria-describedby={`${helpId} ${shared ? `${pillId} ` : ""}${suggested && suggested.text === draft ? `${noteId} ` : ""}${countId}`}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          // The caret goes to the end of the text.
          onFocus={(event) => {
            const { value } = event.currentTarget;
            event.currentTarget.setSelectionRange(value.length, value.length);
          }}
          className="block min-h-[112px] w-full resize-none rounded-[14px] bg-surface px-4 py-3.5 text-[15px] leading-[1.6] text-primary shadow-[inset_0_0_0_1px_var(--field-border)] outline-none placeholder:text-muted focus:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_3px_var(--ring)] max-[570.98px]:placeholder:text-[13px] @max-[520px]:min-h-[132px] @max-[520px]:text-[16px]"
        />

        {suggested && suggested.text === draft && (
          // Until they change a word, so it is clear where the text came from.
          <p
            id={noteId}
            className="-mt-1 flex items-center gap-1.5 text-[12px] text-accent-hover [&_svg]:size-3.5 [&_svg]:shrink-0"
          >
            <SparkleIcon />
            {suggested.ai
              ? "Written by your browser’s AI. Edit it as you like."
              : "Suggested from your titles. Edit it as you like."}
          </p>
        )}

        {suggest && suggest.titles.length > 0 && tries === 0 && !draft && (
          // Before the first suggestion: where it will come from.
          <p className="-mt-1 flex items-start gap-1.5 text-[12px] leading-[1.4] text-muted [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0">
            <InfoIcon />
            {aiReady
              ? "Your browser’s AI is on, so suggestions are written by it, on your device."
              : "If your browser has built-in AI, it can write the description for you, on your device."}
          </p>
        )}

        {request === "copied" && (
          <p
            role="status"
            className="-mt-1 flex items-start gap-1.5 text-[12px] leading-[1.4] text-secondary [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-accent"
          >
            <InfoIcon />
            Copied. Paste it into the AI you use, then paste its answer here. It
            will see this group’s name and titles.
          </p>
        )}
        {request === "opened" && (
          <p
            role="status"
            className="-mt-1 flex items-start gap-1.5 text-[12px] leading-[1.4] text-secondary [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-accent"
          >
            <InfoIcon />
            Opened in a new tab. Send the request there, then paste the answer
            here.
          </p>
        )}
        {request === "nopaste" && (
          <p
            role="status"
            className="-mt-1 flex items-start gap-1.5 text-[12px] leading-[1.4] text-secondary [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-accent"
          >
            <InfoIcon />
            Nothing could be pasted. Copy the answer first and allow pasting, or
            paste it into the box yourself.
          </p>
        )}
        {request === "failed" && suggest && (
          <div className="-mt-1 flex flex-col gap-1.5">
            <label
              htmlFor={requestId}
              className="text-[12px] leading-[1.4] text-secondary"
            >
              Copying isn’t allowed here. Select this text and copy it, then
              paste it into your AI.
            </label>
            <textarea
              id={requestId}
              readOnly
              rows={4}
              value={aiRequest(suggest.name, suggest.titles, suggest.order)}
              onFocus={(event) => event.currentTarget.select()}
              className="block w-full resize-none rounded-[12px] bg-surface px-3 py-2.5 text-[12.5px] leading-[1.5] text-primary shadow-[inset_0_0_0_1px_var(--field-border)] outline-none focus:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_3px_var(--ring)]"
            />
          </div>
        )}

        {/* Under the field: suggest, clear it, and how much is left. */}
        <div className="-mt-1 flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-1">
            {suggest && suggest.titles.length > 0 && (
              <button
                type="button"
                disabled={writing}
                onClick={() => void suggestOne()}
                className="-ml-2 flex h-7 items-center gap-1 rounded-[8px] px-2 text-[12.5px] font-semibold text-accent-hover outline-none hover:bg-(--soft) focus-visible:shadow-[0_0_0_3px_var(--ring)] disabled:opacity-60 [&_svg]:size-3.5"
              >
                <SparkleIcon />
                {writing
                  ? "Writing…"
                  : tries > 0
                    ? "Suggest another"
                    : "Suggest a description"}
              </button>
            )}
            {suggest &&
              suggest.titles.length > 0 &&
              AI_CHATS.map((chat) => (
                <a
                  key={chat.name}
                  href={`${chat.url}${encodeURIComponent(aiRequest(suggest.name, suggest.titles, suggest.order))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setAsked(true);
                    setRequest("opened");
                  }}
                  className="flex h-7 items-center rounded-[8px] px-2 text-[12.5px] font-semibold text-secondary outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)]"
                >
                  Suggest from {chat.name}
                  <span className="ml-1 font-medium text-muted">
                    (opens in your browser)
                  </span>
                </a>
              ))}
            {suggest && suggest.titles.length > 0 && (
              <button
                type="button"
                disabled={!asked}
                title={
                  asked
                    ? undefined
                    : "Use Suggest from AI Mode or Copy request first"
                }
                onClick={() => void paste()}
                className="flex h-7 items-center rounded-[8px] px-2 text-[12.5px] font-semibold text-secondary outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] disabled:opacity-40 disabled:hover:bg-transparent"
              >
                Paste answer
              </button>
            )}
            {suggest && suggest.titles.length > 0 && (
              <button
                type="button"
                onClick={() => void copyRequest()}
                className="flex h-7 items-center gap-1 rounded-[8px] px-2 text-[12.5px] font-semibold text-secondary outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-3.5"
              >
                <CopyIcon />
                Copy request for your AI
              </button>
            )}
            {before !== undefined && before !== draft && (
              <button
                type="button"
                onClick={() => {
                  onChange(before);
                  setBefore(undefined);
                  field.current?.focus();
                }}
                className="h-7 rounded-[8px] px-2 text-[12.5px] font-semibold text-secondary outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)]"
              >
                Undo
              </button>
            )}
            {draft && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  field.current?.focus();
                }}
                className="h-7 rounded-[8px] px-2 text-[12.5px] font-semibold text-secondary outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)]"
              >
                Clear text
              </button>
            )}
          </div>
          <Counter length={draft.length} id={countId} />
          <span role="status" className="sr-only">
            {said || notice}
          </span>
        </div>

        {/* Where it stands, and what to do about it. */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-3 border-t border-border pt-3.5">
          <p className="flex items-center gap-2 text-[12.5px] text-secondary @max-[520px]:basis-full">
            <span
              aria-hidden="true"
              className={cn(
                "size-2 rounded-full",
                changed ? "bg-(--warn-dot)" : "bg-selected",
              )}
            />
            {changed ? "Unsaved changes" : "No changes yet"}
          </p>
          <p className="ml-auto text-[12px] text-muted @max-[520px]:hidden [@media(hover:none)]:hidden">
            Esc to cancel · Ctrl+Enter to save
          </p>
          <Button
            type="button"
            variant="soft"
            onClick={onCancel}
            className="h-10 min-h-0 rounded-[12px] px-4 text-[14px] font-semibold @max-[520px]:h-11 @max-[520px]:flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={!changed}
            className="h-10 min-h-0 gap-2 rounded-[12px] px-4 text-[14px] font-semibold shadow-[0_6px_16px_-4px_var(--glow)] disabled:bg-selected disabled:text-muted disabled:opacity-100 disabled:shadow-none @max-[520px]:h-11 @max-[520px]:flex-1 [&_svg]:size-[18px]"
          >
            <CheckIcon />
            Save
          </Button>
        </div>
      </form>
    </div>
  );
}
