import type { ReactNode, SVGProps } from "react";

function Icon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
      {...props}
    >
      {children as ReactNode}
    </svg>
  );
}

export const MenuIcon = () => (
  <Icon>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icon>
);
export const CloseIcon = () => (
  <Icon>
    <path d="M6 6l12 12M18 6L6 18" />
  </Icon>
);
export const PanelIcon = () => (
  <Icon>
    <rect x="3" y="4" width="18" height="16" rx="3" />
    <path d="M9 4v16" />
  </Icon>
);
export const SearchIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.8-3.8" />
  </Icon>
);
export const ShieldIcon = () => (
  <Icon>
    <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z" />
  </Icon>
);

export const ShieldCheckIcon = () => (
  <Icon>
    <path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z" />
    <path d="M9 12l2 2 4-4" />
  </Icon>
);

export const SparkleIcon = () => (
  <Icon>
    <path d="M12 4v3M12 17v3M4 12h3M17 12h3M6.5 6.5l2 2M15.5 15.5l2 2M6.5 17.5l2-2M15.5 8.5l2-2" />
  </Icon>
);

export const CheckAllIcon = () => (
  <Icon>
    <path d="M3 13l4 4 9-10M12 16l1 1 8-10" />
  </Icon>
);

export const SettingsIcon = () => (
  <Icon>
    <path d="M4 8h9M19 8h1M4 16h1M11 16h9" />
    <circle cx="16" cy="8" r="3" />
    <circle cx="8" cy="16" r="3" />
  </Icon>
);
export const ArrowRightIcon = () => (
  <Icon>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Icon>
);

/** Two closing quote marks: the words as typed. */
export const QuoteIcon = () => (
  <Icon>
    <path d="M5 7h5v6c0 2.5-1.5 4-4 4.5M14 7h5v6c0 2.5-1.5 4-4 4.5" />
  </Icon>
);
export const CheckIcon = () => (
  <Icon>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Icon>
);
/** A rounded square with a tick: pick several. */
export const SelectBoxIcon = () => (
  <Icon>
    <rect x="4" y="4" width="16" height="16" rx="4" />
    <path d="M8.5 12.3l2.6 2.6 4.6-5" />
  </Icon>
);
export const MoreIcon = () => (
  <Icon fill="currentColor" stroke="none">
    <circle cx="12" cy="5" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="12" cy="19" r="1.7" />
  </Icon>
);
export const HomeIcon = () => (
  <Icon>
    <path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-5h4v5" />
  </Icon>
);
export const StarIcon = () => (
  <Icon>
    <path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z" />
  </Icon>
);
export const InfoIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </Icon>
);
/** A cute slanted "i": a chubby stem, a round dot and a twinkling sparkle. */
export const ItalicIIcon = () => (
  <Icon strokeWidth="3">
    <path className="info-i-stem" d="M13 10.5L10.8 19" />
    <circle
      className="info-i-dot"
      cx="14.8"
      cy="5"
      r="1.9"
      fill="currentColor"
      stroke="none"
    />
    <path className="info-i-spark" strokeWidth="1.6" d="M19.5 9v3M18 10.5h3" />
  </Icon>
);
export const PencilIcon = () => (
  <Icon>
    <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19zM14.5 6.5l3 3" />
  </Icon>
);
export const BanIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M6 6l12 12" />
  </Icon>
);
export const PlusIcon = () => (
  <Icon>
    <path d="M12 5v14M5 12h14" />
  </Icon>
);
export const MinusIcon = () => (
  <Icon>
    <path d="M5 12h14" />
  </Icon>
);
export const MinusCircleIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12h8" />
  </Icon>
);
export const SortIcon = () => (
  <Icon>
    <path d="M8 5v14M4.5 15.5L8 19l3.5-3.5M16 19V5M12.5 8.5L16 5l3.5 3.5" />
  </Icon>
);
export const SkipIcon = () => (
  <Icon>
    <path d="M5 6l8 6-8 6V6zM18 6v12" />
  </Icon>
);

export const DoneIcon = () => (
  <Icon>
    <path d="M2 12.5l4.5 4.5L16 7.5M11.5 16l1 1L22 7.5" />
  </Icon>
);
export const BookmarkIcon = () => (
  <Icon>
    <path d="M6 4.5A1.5 1.5 0 017.5 3h9A1.5 1.5 0 0118 4.5V21l-6-4-6 4z" />
  </Icon>
);
export const ClockIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 2" />
  </Icon>
);
export const HourglassIcon = () => (
  <Icon>
    <path d="M6 3h12M6 21h12M7 3v3.5L12 12l5-5.5V3M7 21v-3.5L12 12l5 5.5V21" />
  </Icon>
);
export const SunIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </Icon>
);
export const MoonIcon = () => (
  <Icon>
    <path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" />
  </Icon>
);
export const ChevronIcon = () => (
  <Icon>
    <path d="M9 6l6 6-6 6" />
  </Icon>
);
export const PauseIcon = () => (
  <Icon>
    <path d="M9 6v12M15 6v12" />
  </Icon>
);
export const PlayIcon = () => (
  <Icon>
    <path d="M8 5.5l11 6.5-11 6.5z" />
  </Icon>
);
export const RestoreIcon = () => (
  <Icon>
    <path d="M3.5 12a8.5 8.5 0 108.5-8.5A8.5 8.5 0 005.6 6.4L3.5 8.5M3.5 4v4.5H8" />
  </Icon>
);

export const HistoryIcon = () => (
  <Icon>
    <path d="M3.5 12a8.5 8.5 0 108.5-8.5A8.5 8.5 0 005.6 6.4L3.5 8.5" />
    <path d="M3.5 4v4.5H8M12 8v4.5l3 1.8" />
  </Icon>
);
export const BarsIcon = () => (
  <Icon>
    <path d="M6 20v-7M12 20V5M18 20v-10" />
  </Icon>
);
export const CloudIcon = () => (
  <Icon>
    <path d="M7 18a4.5 4.5 0 01-.6-8.96A6 6 0 0118 10.5a3.75 3.75 0 01-.5 7.5z" />
  </Icon>
);
export const TvIcon = () => (
  <Icon>
    <rect x="3" y="6.5" width="18" height="12" rx="2.5" />
    <path d="M8 3.5l4 3 4-3M8 21h8" />
  </Icon>
);
export const BookIcon = () => (
  <Icon>
    <path d="M12 6.5C10.5 5.2 8.2 4.5 5 4.5v13c3.2 0 5.5.7 7 2 1.5-1.3 3.8-2 7-2v-13c-3.2 0-5.5.7-7 2zM12 6.5v13" />
  </Icon>
);
/** A closed book with a ribbon: a novel, apart from the open book of manga. */
export const ClosedBookIcon = () => (
  <Icon>
    <path d="M5 19V5.5A2.5 2.5 0 0 1 7.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5 1.5 1.5 0 0 0 6.5 21H19" />
    <path d="M12 3v8l2.5-2 2.5 2V3" />
  </Icon>
);
/** A square, a circle and a triangle: a type of your own, of any kind. */
export const ShapesIcon = () => (
  <Icon>
    <path d="M12 3.5l4.2 7H7.8z" />
    <rect x="4" y="13.5" width="7" height="7" rx="1.5" />
    <circle cx="17" cy="17" r="3.5" />
  </Icon>
);
export const HeadphonesIcon = () => (
  <Icon>
    <path d="M4 17v-4a8 8 0 0 1 16 0v4" />
    <rect x="4" y="14" width="4" height="6" rx="1.5" />
    <rect x="16" y="14" width="4" height="6" rx="1.5" />
  </Icon>
);
export const EyeIcon = () => (
  <Icon>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="2.8" />
  </Icon>
);
export const EyeOffIcon = () => (
  <Icon>
    <path d="M4 4l16 16M9.9 5.7A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.6 3.4M6.4 7.3A15.6 15.6 0 0 0 2.5 12S6 18.5 12 18.5c1.5 0 2.8-.4 4-1M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </Icon>
);
export const ArrowLeftIcon = () => (
  <Icon>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Icon>
);
export const UserXIcon = () => (
  <Icon>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M3 19.5a6 6 0 0112 0M16.5 9.5l4 4M20.5 9.5l-4 4" />
  </Icon>
);
export const MailIcon = () => (
  <Icon>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
    <path d="M4 8l8 5 8-5" />
  </Icon>
);
export const MailXIcon = () => (
  <Icon>
    <path d="M12 18.5H6a2.5 2.5 0 01-2.5-2.5V8A2.5 2.5 0 016 5.5h12A2.5 2.5 0 0120.5 8v4M4 8l8 5 8-5M16 15.5l4 4M20 15.5l-4 4" />
  </Icon>
);
export const CardIcon = () => (
  <Icon>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
    <path d="M8 9.5v5" />
  </Icon>
);
export const CircleCheckIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M8.5 12l2.5 2.5 4.5-5" />
  </Icon>
);
export const LifebuoyIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="3.5" />
    <path d="M6 6l3.5 3.5M14.5 14.5L18 18M18 6l-3.5 3.5M9.5 14.5L6 18" />
  </Icon>
);
export const GlobeIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M2.5 12h19" />
    <path d="M12 2.5c2.6 2.6 4 5.9 4 9.5s-1.4 6.9-4 9.5c-2.6-2.6-4-5.9-4-9.5s1.4-6.9 4-9.5z" />
  </Icon>
);
export const ExternalIcon = () => (
  <Icon>
    <path d="M14 4.5h5.5V10M19.5 4.5L11 13" />
    <path d="M17.5 14v4.5a1.5 1.5 0 01-1.5 1.5H6a1.5 1.5 0 01-1.5-1.5V8A1.5 1.5 0 016 6.5h4.5" />
  </Icon>
);
export const FileTextIcon = () => (
  <Icon>
    <path d="M7 3.5h7l4 4V19.5a1.5 1.5 0 01-1.5 1.5h-9A1.5 1.5 0 017 19.5v-16z" />
    <path d="M9.5 12h5M9.5 15.5h5" />
  </Icon>
);
export const ClapperIcon = () => (
  <Icon>
    <rect x="3.5" y="9.5" width="17" height="10" rx="2" />
    <path d="M3.5 9.5l1.6-4.2 14 1.2-.5 3M8 5.7l2 3.6M13 6.1l2 3.5" />
  </Icon>
);
export const TvOffIcon = () => (
  <Icon>
    <rect x="3" y="6.5" width="18" height="12" rx="2.5" />
    <path d="M8 3.5l4 3 4-3M8 21h8M3 3l18 18" />
  </Icon>
);
export const DownloadIcon = () => (
  <Icon>
    <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14" />
  </Icon>
);
export const CoffeeIcon = () => (
  <Icon>
    <path d="M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 2v2M10 2v2M14 2v2" />
  </Icon>
);

export const PinIcon = () => (
  <Icon>
    <path d="M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v5" />
  </Icon>
);

export const UnpinIcon = () => (
  <Icon>
    <path d="M9 4h6l-1 6 3 3v2H7v-2l3-3zM12 15v5M4 4l16 16" />
  </Icon>
);

export const HeartIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className="shrink-0"
  >
    <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.9 5 6.2 5c2 0 3.6 1.1 4.4 2.6h2.8C14.2 6.1 15.8 5 17.8 5c3.3 0 5.3 3.4 3.8 6.8C19.5 16.4 12 21 12 21z" />
  </svg>
);
export const LibraryIcon = () => (
  <Icon>
    <path d="M5 4v16M10 4v16" />
    <path d="M14.5 5.5l4.5 1-3.5 13.5-4.5-1z" />
  </Icon>
);
export const GridIcon = () => (
  <Icon>
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
  </Icon>
);
export const ListIcon = () => (
  <Icon>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" strokeWidth="2.6" />
  </Icon>
);
export const RankedIcon = () => (
  <Icon>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <path
      d="M4 4.8l1.3-.8v4M3.8 11h2.6l-2.6 3h2.6M3.8 17.2h2.6l-1 1.1c.9 0 1.3.6 1.3 1.2 0 .7-.6 1.3-1.5 1.3-.5 0-.9-.1-1.3-.4"
      strokeWidth="1.5"
    />
  </Icon>
);
export const CategoryIcon = () => (
  <Icon>
    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h5.4a1.5 1.5 0 0 1 1.06.44l7.6 7.6a1.5 1.5 0 0 1 0 2.12l-5.4 5.4a1.5 1.5 0 0 1-2.12 0l-7.6-7.6A1.5 1.5 0 0 1 4 10.9z" />
    <path d="M8.5 8.5h.01" strokeWidth="2.6" />
  </Icon>
);
export const CalendarIcon = () => (
  <Icon>
    <rect x="4" y="5.5" width="16" height="14.5" rx="3" />
    <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
  </Icon>
);
export const ChevronLeftIcon = () => (
  <Icon>
    <path d="M14.5 6l-6 6 6 6" />
  </Icon>
);
export const ChevronRightIcon = () => (
  <Icon>
    <path d="M9.5 6l6 6-6 6" />
  </Icon>
);
export const LogoutIcon = () => (
  <Icon>
    <path d="M10 4.5H7A2.5 2.5 0 0 0 4.5 7v10A2.5 2.5 0 0 0 7 19.5h3" />
    <path d="M15 8l4 4-4 4M19 12H9.5" />
  </Icon>
);
export const ChevronDownIcon = () => (
  <Icon>
    <path d="M6 9.5l6 6 6-6" />
  </Icon>
);
export const FilterIcon = () => (
  <Icon>
    <path d="M4 7h16M7 12h10M10 17h4" />
  </Icon>
);
export const SearchMinusIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M20 20l-4.2-4.2M8.5 11h5" />
  </Icon>
);
export const CornerArrowIcon = () => (
  <Icon>
    <path d="M6 5v6a4 4 0 0 0 4 4h9" />
    <path d="M15 11l4 4-4 4" />
  </Icon>
);
export const LayersIcon = () => (
  <Icon>
    <path d="M12 4l8 4.2-8 4.2-8-4.2z" />
    <path d="M4 12.2l8 4.2 8-4.2M4 16.2l8 4.2 8-4.2" />
  </Icon>
);
export const BoltIcon = () => (
  <Icon>
    <path d="M13 3L5 13.5h6L10.5 21 19 10h-6z" />
  </Icon>
);
export const ScrollIcon = () => (
  <Icon>
    <rect x="6" y="3.5" width="12" height="17" rx="2.5" />
    <path d="M9.5 8h5M9.5 12h5M9.5 16h3" />
  </Icon>
);
export const FolderIcon = () => (
  <Icon>
    <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H10l2 2.2h5.5A2.5 2.5 0 0 1 20 9.7v7.8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z" />
  </Icon>
);
export const SlidersIcon = () => (
  <Icon>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </Icon>
);

export const GearIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" />
  </Icon>
);

export const MonitorIcon = () => (
  <Icon>
    <rect x="3" y="4" width="18" height="12" rx="2" />
    <path d="M8 20h8M12 16v4" />
  </Icon>
);

export const UploadIcon = () => (
  <Icon>
    <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
  </Icon>
);

export const RefreshIcon = () => (
  <Icon>
    <path d="M20 11a8 8 0 00-14.5-4M4 5v3h3M4 13a8 8 0 0014.5 4M20 19v-3h-3" />
  </Icon>
);

export const TrashIcon = () => (
  <Icon>
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3" />
  </Icon>
);
export const WarningIcon = () => (
  <Icon>
    <path d="M12 4 2.5 20h19L12 4zM12 10v4.5M12 17.5v.01" />
  </Icon>
);

export const AlertIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5v5.5M12 16.5v.01" />
  </Icon>
);

export const ShareIcon = () => (
  <Icon>
    <path d="M12 15V4M8 8l4-4 4 4M7 11H6a1 1 0 00-1 1v7a1 1 0 001 1h12a1 1 0 001-1v-7a1 1 0 00-1-1h-1" />
  </Icon>
);

export const LinkIcon = () => (
  <Icon>
    <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" />
  </Icon>
);

export const UnlinkIcon = () => (
  <Icon>
    <path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1M4 4l16 16" />
  </Icon>
);

export const LockIcon = () => (
  <Icon>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 018 0v3" />
  </Icon>
);

export const CopyIcon = () => (
  <Icon>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M15 9V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7a2 2 0 002 2h3" />
  </Icon>
);
/** A clipboard: paste what was copied. */
export const PasteIcon = () => (
  <Icon>
    <path d="M9 5H7a2 2 0 00-2 2v11a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
    <rect x="9" y="3" width="6" height="4" rx="1" />
    <path d="M9 12h6M9 15.5h4" />
  </Icon>
);
export const FlagIcon = () => (
  <Icon>
    <path d="M5 21V4h11l-1.5 4L16 12H5" />
  </Icon>
);
export const TagIcon = () => (
  <Icon>
    <path d="M3 11V4a1 1 0 0 1 1-1h7l10 10-8 8L3 11Z" />
    <path d="M8 8h.01" />
  </Icon>
);
export const TextIcon = () => (
  <Icon>
    <path d="M5 6V4h14v2M12 4v16M9 20h6" />
  </Icon>
);
export const FilmIcon = () => (
  <Icon>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M7 4v16M17 4v16M3 12h18M3 8h4M3 16h4M17 8h4M17 16h4" />
  </Icon>
);
export const ArrowUpIcon = () => (
  <Icon>
    <path d="M12 19V5M6 11l6-6 6 6" />
  </Icon>
);
export const ArrowDownIcon = () => (
  <Icon>
    <path d="M12 5v14M6 13l6 6 6-6" />
  </Icon>
);
export const GripIcon = () => (
  <Icon strokeWidth="2.6">
    <path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" />
  </Icon>
);
export const KeyboardIcon = () => (
  <Icon>
    <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
    <path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M7 14h10" />
  </Icon>
);
export const ChevronUpIcon = () => (
  <Icon>
    <path d="M6 14.5l6-6 6 6" />
  </Icon>
);
export const UsersIcon = () => (
  <Icon>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M3 19.5a6 6 0 0112 0M16 5a3.5 3.5 0 010 6.5M17.5 14.2a6 6 0 013.5 5.3" />
  </Icon>
);
export const ArchiveIcon = () => (
  <Icon>
    <rect x="3.5" y="4.5" width="17" height="4.5" rx="1.2" />
    <path d="M5 9v9a1.5 1.5 0 001.5 1.5h11A1.5 1.5 0 0019 18V9M10 13h4" />
  </Icon>
);
export const PhoneInstallIcon = () => (
  <Icon>
    <rect x="6" y="3" width="12" height="18" rx="2.5" />
    <path d="M12 15V9M9.5 11.5L12 9l2.5 2.5" />
  </Icon>
);
export const TrendIcon = () => (
  <Icon>
    <path d="M4 16l5-5 4 3 7-7" />
    <path d="M15 7h5v5" />
  </Icon>
);
export const DevicesIcon = () => (
  <Icon>
    <rect x="3" y="5" width="12" height="10" rx="2" />
    <rect x="14" y="10" width="7" height="10" rx="2" />
  </Icon>
);
