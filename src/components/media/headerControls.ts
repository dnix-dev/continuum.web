// The controls in a title's list header (Releases, Seasons, Chapters): the
// list / grid switch, the sort and Mark all are as tall as the menu button
// beside the title: 32px, 36px from 720px and 40px from 1025px.

/** For the list / grid switch: a track of that height around its two buttons. */
export const HEADER_TOGGLE =
  "p-0.5 min-[1025px]:p-1 [&_button]:size-7 min-[720px]:[&_button]:size-8";

/** For a text button beside it. */
export const HEADER_BUTTON =
  "h-8 min-h-8 min-[720px]:h-9 min-[720px]:min-h-9 min-[1025px]:h-10 min-[1025px]:min-h-10";

/**
 * For the check + "Watched" icon-row button: from 720px it is the same height,
 * corners, padding and type as the Sort button beside it; on a phone it is as
 * tall as the icon buttons in its row.
 */
export const HEADER_MARK =
  "min-[720px]:h-9 min-[720px]:rounded-[12px] min-[720px]:px-3.5 min-[720px]:text-sm min-[720px]:[&_svg]:size-4 min-[1025px]:h-10";

/** For a button in a season's or a range's open header. */
export const HEADER_ACTION =
  "h-9 min-h-9 rounded-[12px] px-2.5 text-[13px] font-semibold min-[720px]:px-3.5";
