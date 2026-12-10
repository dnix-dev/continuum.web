import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminGroupCard } from "@/components/admin/AdminGroupCard";
import { AdminSearch } from "@/components/admin/AdminSearch";
import { AdminTabs, TABS, type AdminTab } from "@/components/admin/AdminTabs";
import { BlockedEmails } from "@/components/admin/BlockedEmails";
import { UserCard } from "@/components/admin/UserCard";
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
  searchParams: Promise<{ tab?: string; q?: string }>;
}) {
  // For everyone else there is no such page.
  if (!(await adminId())) notFound();
  const { tab, q } = await searchParams;
  const current: AdminTab =
    TABS.find((item) => item.value === tab)?.value ?? "reports";
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";

  return (
    <main className="mx-auto w-full max-w-[760px] px-4 py-6 lg:py-10">
      <Link
        href="/app"
        className="text-[13px] font-semibold text-secondary hover:text-primary"
      >
        ← Back to the app
      </Link>
      <h1 className="mt-2 text-2xl font-bold text-primary">Admin</h1>
      <AdminTabs current={current} />
      {current === "emails" ? (
        <BlockedEmails emails={await blockedEmails()} />
      ) : current === "users" ? (
        <>
          <AdminSearch tab={current} query={query} label="Name or email" />
          <List
            items={(await adminUsers(query)).map((user) => (
              <UserCard key={user.id} user={user} />
            ))}
            empty="Nothing matches."
          />
        </>
      ) : (
        <>
          <AdminSearch
            tab={current}
            query={query}
            label="Group, name or email"
          />
          <List
            items={(
              await adminGroups({
                reportedOnly: current === "reports",
                query,
              })
            ).map((group) => (
              <AdminGroupCard key={group.id} group={group} />
            ))}
            empty={
              query
                ? "Nothing matches."
                : current === "reports"
                  ? "Nothing has been reported."
                  : "No groups are shared."
            }
          />
        </>
      )}
    </main>
  );
}

function List({ items, empty }: { items: React.ReactNode[]; empty: string }) {
  if (!items.length) {
    return <p className="mt-8 text-center text-secondary">{empty}</p>;
  }
  return (
    <>
      <ul className="mt-4 flex flex-col gap-3">{items}</ul>
      {items.length === 100 && (
        <p className="mt-3 text-center text-[13px] text-muted">
          Showing the first 100. Search to find others.
        </p>
      )}
    </>
  );
}
