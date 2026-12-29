import { splitMatch } from "@/lib/highlight";

/** `text` with what was searched for marked. */
export function Highlight({ text, query }: { text: string; query: string }) {
  return splitMatch(text, query).map((piece, index) =>
    piece.match ? (
      <mark key={index} className="rounded-[4px] bg-(--soft) text-inherit">
        {piece.text}
      </mark>
    ) : (
      piece.text
    ),
  );
}
