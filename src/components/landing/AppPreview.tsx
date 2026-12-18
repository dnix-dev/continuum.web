import { DesktopTopBar } from "@/components/layout/DesktopTopBar";
import { MobileTopBar } from "@/components/layout/MobileTopBar";
import { Sidebar } from "@/components/layout/Sidebar";
import { HomeView } from "@/components/views/HomeView";
import { StaticAuthProvider } from "@/context/AuthProvider";
import { LibraryProvider } from "@/context/LibraryProvider";
import { ViewProvider } from "@/context/ViewProvider";
import { exampleLibrary } from "@/lib/exampleLibrary";
import type { TrendingTitle } from "@/lib/landingData";
import type { User } from "@/types/media";

const noop = () => {};
// What the desktop top bar asks of the sidebar: here it never moves.
const STILL = {
  opened: false,
  enter: noop,
  openNow: noop,
  keep: noop,
  close: noop,
  leave: noop,
};
const VISITOR: User = {
  id: "example",
  name: "Demo visitor",
  email: "demo@continuum.invalid",
};

/**
 * The dashboard, drawn by the app's own sidebar, top bars and home screen,
 * given a made-up library (see `exampleLibrary`) and a made-up user. A change
 * to any of those shows here too, and it takes the reader's accent, light or
 * dark and font. It is `inert` and the library is read-only, so nothing in it
 * can be used or saved: it is a picture of the app.
 */
export function AppPreview({ titles }: { titles: TrendingTitle[] }) {
  const items = exampleLibrary(titles);

  return (
    <StaticAuthProvider user={VISITOR}>
      <ViewProvider>
        <LibraryProvider
          readOnly
          initial={{
            items,
            groups: {},
            newestFirst: [],
            dismissed: [],
            shares: {},
            kinds: {},
            seriesOrders: {},
            imports: {},
            updatable: [],
            orderDiffers: [],
            follows: {},
            unlisted: {},
            descriptions: {},
            sharingEntries: [],
            sharingSources: [],
            sharingOwnTitles: [],
            linkOnly: [],
            held: {},
            sharingBlocked: false,
            isAdmin: false,
            orders: {},
            tours: { done: [], off: [] },
            relinkable: [],
            sourceGone: [],
            followers: {},
            hearts: {},
          }}
        >
          <div
            role="img"
            aria-label="The Continuum dashboard: each title with where you left off and where to continue."
            // A narrower sidebar and less padding than a full screen, so the cards
            // still fall into columns in this smaller frame, as they do in the app.
            className="mx-auto w-full max-w-[1160px] overflow-hidden rounded-lg border border-border bg-bg text-left shadow-card select-none [--sidebar-w:15rem]"
          >
            <div
              inert
              aria-hidden="true"
              className="relative flex max-h-[640px] overflow-hidden"
            >
              <aside className="hidden w-(--sidebar-w) shrink-0 border-r border-border bg-surface lg:block">
                <Sidebar />
              </aside>
              <div className="min-w-0 flex-1">
                <DesktopTopBar pinned opening={STILL} onToggle={noop} />
                <div className="lg:hidden">
                  <MobileTopBar onOpenMenu={noop} onOpenSearch={noop} />
                </div>
                <div className="p-4 lg:p-6">
                  <HomeView />
                </div>
              </div>
              {/* The page runs on past the frame, so it fades out rather than stops. */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-[linear-gradient(to_top,var(--bg),transparent)] lg:left-(--sidebar-w)" />
            </div>
          </div>
        </LibraryProvider>
      </ViewProvider>
    </StaticAuthProvider>
  );
}
