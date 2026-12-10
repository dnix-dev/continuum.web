import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { AdminGroups } from "@/components/admin/AdminGroups";
import { AdminSearch } from "@/components/admin/AdminSearch";
import { AdminTabs, TABS, type AdminTab } from "@/components/admin/AdminTabs";
import { BlockedEmails } from "@/components/admin/BlockedEmails";
import { Pagination } from "@/components/admin/Pagination";
import { UserCard } from "@/components/admin/UserCard";
import { SHARED_LAYOUT_COOKIE } from "@/lib/layoutCookie";
import { adminId } from "@/server/admin/access";
import { adminGroups } from "@/server/admin/groups";
import { adminUsers, blockedEmails } from "@/server/admin/users";

export const metadata: Metadata = {
  title: "Admin · Continuum",
  robots: { index: false, follow: false },
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string; page?: string }>;
}) {
  // For everyone else there is no such page.
  if (!(await adminId())) notFound();
  const { tab, q, page } = await searchParams;
  const current: AdminTab =
    TABS.find((item) => item.value === tab)?.value ?? "reports";
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";

  return (
    <main className="mx-auto w-full px-3.5 py-6 min-[720px]:w-[90%] min-[720px]:px-0 lg:py-10">
      <Link
        href="/app"
        className="text-[13px] font-semibold text-secondary hover:text-primary"
      >
        ← Back to the app
      </Link>
      <h1 className="mt-2 text-[22px] font-bold text-primary">Admin</h1>
      <AdminTabs current={current} />
      {current === "emails" ? (
        <Emails page={Number(page)} />
      ) : (
        <>
          <AdminSearch
            tab={current}
            query={query}
            label={
              current === "users" ? "Name or email" : "Group, name or email"
            }
          />
          {current === "users" ? (
            <Users query={query} page={Number(page)} />
          ) : (
            <Groups tab={current} query={query} page={Number(page)} />
          )}
        </>
      )}
    </main>
  );
}

async function Emails({ page }: { page: number }) {
  const list = await blockedEmails(page);
  return (
    <>
      <BlockedEmails emails={list.items} />
      <Pagination tab="emails" query="" page={list.page} pages={list.pages} />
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
      <ul className="mt-4 grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(340px,1fr))]">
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
}: {
  tab: "reports" | "groups";
  query: string;
  page: number;
}) {
  const reportedOnly = tab === "reports";
  const list = await adminGroups({ reportedOnly, query, page });
  const saved = (await cookies()).get(SHARED_LAYOUT_COOKIE)?.value;
  if (!list.items.length) {
    return (
      <p className="mt-8 text-center text-secondary">
        {query
          ? "Nothing matches."
          : reportedOnly
            ? "Nothing has been reported."
            : "No groups are shared."}
      </p>
    );
  }
  return (
    <>
      <AdminGroups
        groups={list.items}
        total={list.total}
        drawn={saved === "list" || saved === "grid" ? saved : undefined}
      />
      <Pagination tab={tab} query={query} page={list.page} pages={list.pages} />
    </>
  );
}
