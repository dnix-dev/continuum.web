// Accounts as the admin sees them, and what can be done to one. Also used by
// `npm run moderate`, so nothing here may need a request.
import { blockedEmailsLoosely, userIdsLoosely } from "./looseMatch";
import { DEMO_DOMAIN } from "@/lib/demo";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/server/db";
import { pageOf, type Paged } from "@/server/admin/paging";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  /** A drawing, a Google photo, or their upload. */
  image?: string;
  /** How many titles their library holds; not which. */
  titles: number;
  joinedAt: number;
  sharedGroups: number;
  isAdmin: boolean;
  banned: boolean;
  sharingBlocked: boolean;
};

/** Newest first. Demo visitors aren't accounts anyone made, so they're left out. */
export async function adminUsers(
  query?: string,
  page = 1,
): Promise<Paged<AdminUser>> {
  const match = query && { contains: query, mode: "insensitive" as const };
  const where = {
    NOT: { email: { endsWith: `@${DEMO_DOMAIN}` } },
    ...(match && {
      OR: [
        { name: match },
        { email: match },
        { id: { in: await userIdsLoosely(query) } },
      ],
    }),
  } satisfies Prisma.UserWhereInput;
  const { skip, take, ...paging } = pageOf(
    await db.user.count({ where }),
    page,
  );
  const users = await db.user.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    skip,
    take,
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      createdAt: true,
      isAdmin: true,
      banned: true,
      sharingBlocked: true,
      _count: {
        select: {
          items: true,
          groups: { where: { shareToken: { not: null } } },
        },
      },
    },
  });
  const items = users.map(({ createdAt, _count, image, ...user }) => ({
    ...user,
    // An upload is served to its owner only, so admins have their own address.
    image: image?.startsWith("/api/avatar")
      ? `/api/admin/avatar/${user.id}`
      : (image ?? undefined),
    titles: _count.items,
    joinedAt: createdAt.getTime(),
    sharedGroups: _count.groups,
  }));
  return { items, ...paging };
}

const endLinks = (userId: string) =>
  db.group.updateMany({
    where: { userId },
    data: { shareToken: null, sharedAt: null },
  });

/** Blocking also ends the links they have; unblocking doesn't bring them back. */
export async function setSharingBlocked(userId: string, blocked: boolean) {
  await db.user.updateMany({
    where: { id: userId },
    data: { sharingBlocked: blocked },
  });
  if (blocked) await endLinks(userId);
}

/**
 * Signs them out everywhere, refuses new sign-ins and ends their links. The
 * library is kept. An admin can't be banned: take the flag away first.
 */
export async function banUser(userId: string): Promise<boolean> {
  const { count } = await db.user.updateMany({
    where: { id: userId, isAdmin: false },
    data: { banned: true },
  });
  if (!count) return false;
  await db.session.deleteMany({ where: { userId } });
  await endLinks(userId);
  return true;
}

export async function unbanUser(userId: string) {
  await db.user.updateMany({ where: { id: userId }, data: { banned: false } });
}

export async function blockedEmails(
  query = "",
  page = 1,
): Promise<Paged<string>> {
  const where = query
    ? {
        OR: [
          { email: { contains: query, mode: "insensitive" as const } },
          { email: { in: await blockedEmailsLoosely(query) } },
        ],
      }
    : undefined;
  const { skip, take, ...paging } = pageOf(
    await db.blockedEmail.count({ where }),
    page,
  );
  const rows = await db.blockedEmail.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { email: "asc" }],
    skip,
    take,
  });
  return { items: rows.map((row) => row.email), ...paging };
}

export type BlockResult = "added" | "invalid" | "account";

/** For an address with no account yet; one that has an account is banned. */
export async function blockEmail(value: string): Promise<BlockResult> {
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "invalid";
  }
  if (await db.user.findUnique({ where: { email }, select: { id: true } })) {
    return "account";
  }
  await db.blockedEmail.upsert({
    where: { email },
    create: { email },
    update: {},
  });
  return "added";
}

export async function unblockEmail(email: string) {
  await db.blockedEmail.deleteMany({ where: { email: email.toLowerCase() } });
}
