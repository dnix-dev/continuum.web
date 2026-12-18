import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { AdminDemos } from "@/components/admin/AdminDemos";
import { AdminRatings } from "@/components/admin/AdminRatings";
import { AdminTours } from "@/components/admin/AdminTours";
import { AdminGroups } from "@/components/admin/AdminGroups";
import { AdminSearch } from "@/components/admin/AdminSearch";
import { AdminTabs, TABS, type AdminTab } from "@/components/admin/AdminTabs";
import { BlockedEmails } from "@/components/admin/BlockedEmails";
import { plural } from "@/components/admin/groupText";
import { Pagination } from "@/components/admin/Pagination";
import { ReportSortLinks } from "@/components/admin/ReportSortLinks";
import { EmptyState } from "@/components/ui/EmptyState";
import { ArrowLeftIcon, ShieldCheckIcon } from "@/components/ui/icons";
import { UserCard } from "@/components/admin/UserCard";
import { SHARED_LAYOUT_COOKIE } from "@/lib/layoutCookie";
import { adminId } from "@/server/admin/access";
import { demoSummary } from "@/server/admin/demos";
import { adminGroups, type ReportSort } from "@/server/admin/groups";
import { adminRatings, ratingSummary } from "@/server/admin/ratings";
import { adminUsers, blockedEmails } from "@/server/admin/users";
import { db } from "@/server/db";

export const metadata: Metadata = {
  title: "Admin · Continuum",
  robots: { index: false, follow: false },
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    q?: string;
    page?: string;
    sort?: string;
  }>;
}) {
  // For everyone else there is no such page.
  if (!(await adminId())) notFound();
  const { tab, q, page, sort: by } = await searchParams;
  const current: AdminTab =
    TABS.find((item) => item.value === tab)?.value ?? "reports";
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const sort = by === "oldest" ? "oldest" : "latest";
  // For the badge on the Reports tab, which every tab shows.
  const { total: reported } = await adminGroups({ reportedOnly: true });

  return (
    <main className="mx-auto w-full px-3.5 pt-6 pb-20 min-[720px]:w-[90%] min-[720px]:px-0 lg:pt-10">
      <Link
        href="/app"
        className="inline-flex h-8 items-center gap-1.5 rounded-[10px] bg-hover pr-3 pl-2 text-[13px] font-semibold text-secondary hover:bg-selected hover:text-primary [&_svg]:size-4"
      >
        <ArrowLeftIcon />
        Back to the app
      </Link>
      <div className="mt-4 mb-5 flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-6"
        >
          <ShieldCheckIcon />
        </span>
        <div className="min-w-0">
          <h1 className="text-[26px] leading-8 font-bold text-primary">
            Admin
          </h1>
          <p className="text-[13.5px] text-muted">
            Moderate shared groups and users
          </p>
        </div>
      </div>
      <AdminTabs current={current} reports={reported} />
      {current === "demos" ? (
        <Demos />
      ) : current === "tours" ? (
        <Tours />
      ) : current === "ratings" ? (
        <Ratings page={Number(page)} />
      ) : current === "emails" ? (
        <Emails query={query} page={Number(page)} />
      ) : (
        <>
          <AdminSearch
            tab={current}
            query={query}
            sort={current === "reports" && sort === "oldest" ? sort : undefined}
            label={
              current === "users" ? "Name or email" : "Group, name or email"
            }
          />
          {current === "users" ? (
            <Users query={query} page={Number(page)} />
          ) : (
            <Groups
              tab={current}
              query={query}
              page={Number(page)}
              sort={sort}
            />
          )}
        </>
      )}
    </main>
  );
}

async function Demos() {
  return <AdminDemos summary={await demoSummary()} />;
}

async function Tours() {
  const off = await db.disabledTour.findMany({ select: { id: true } });
  return <AdminTours off={off.map((row) => row.id)} />;
}

async function Ratings({ page }: { page: number }) {
  const [summary, list] = await Promise.all([
    ratingSummary(),
    adminRatings(page),
  ]);
  return (
    <>
      <AdminRatings summary={summary} ratings={list.items} />
      <Pagination tab="ratings" query="" page={list.page} pages={list.pages} />
    </>
  );
}

async function Emails({ query, page }: { query: string; page: number }) {
  const list = await blockedEmails(query, page);
  return (
    <>
      <BlockedEmails
        emails={list.items}
        total={list.total}
        searching={Boolean(query)}
        search={
          <AdminSearch
            tab="emails"
            query={query}
            label="Search blocked emails"
            quiet
          />
        }
      />
      <Pagination
        tab="emails"
        query={query}
        page={list.page}
        pages={list.pages}
      />
    </>
  );
}

async function Users({ query, page }: { query: string; page: number }) {
  const list = await adminUsers(query, page);
  if (!list.items.length) {
    return <p className="mt-8 text-center text-secondary">Nothing matches.</p>;
  }
  return (
    <>
      <p className="mt-[18px] text-[12.5px] font-semibold text-muted">
        {plural(list.total, "account")}
      </p>
      <ul className="mt-3 flex flex-col gap-3">
        {list.items.map((user) => (
          <UserCard key={user.id} user={user} />
        ))}
      </ul>
      <Pagination
        tab="users"
        query={query}
        page={list.page}
        pages={list.pages}
      />
    </>
  );
}

async function Groups({
  tab,
  query,
  page,
  sort,
}: {
  sort: ReportSort;
  tab: "reports" | "groups";
  query: string;
  page: number;
}) {
  const reportedOnly = tab === "reports";
  const list = await adminGroups({ reportedOnly, query, page, sort });
  const saved = (await cookies()).get(SHARED_LAYOUT_COOKIE)?.value;
  if (!list.items.length) {
    if (reportedOnly && !query) {
      return (
        <EmptyState
          className="mt-4"
          icon={<ShieldCheckIcon />}
          title="No open reports"
          description="Groups people report will show up here."
        />
      );
    }
    return (
      <p className="mt-8 text-center text-secondary">
        {query ? "Nothing matches." : "No groups are shared."}
      </p>
    );
  }
  return (
    <>
      <AdminGroups
        groups={list.items}
        total={list.total}
        drawn={saved === "list" || saved === "grid" ? saved : undefined}
        listOnly={reportedOnly}
        sortBy={<ReportSortLinks sort={sort} query={query} />}
      />
      <Pagination
        tab={tab}
        query={query}
        sort={reportedOnly && sort === "oldest" ? sort : undefined}
        page={list.page}
        pages={list.pages}
      />
    </>
  );
}
