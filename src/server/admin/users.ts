// Accounts as the admin sees them, and what can be done to one. Also used by
// `npm run moderate`, so nothing here may need a request.
import { DEMO_DOMAIN } from "@/lib/demo";
import { db } from "@/server/db";

const LIMIT = 100;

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
export async function adminUsers(query?: string): Promise<AdminUser[]> {
  const match = query && { contains: query, mode: "insensitive" as const };
  const users = await db.user.findMany({
    where: {
      NOT: { email: { endsWith: `@${DEMO_DOMAIN}` } },
      ...(match && { OR: [{ name: match }, { email: match }] }),
    },
    orderBy: { createdAt: "desc" },
    take: LIMIT,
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
  return users.map(({ createdAt, _count, image, ...user }) => ({
    ...user,
    // An upload is served to its owner only, so admins have their own address.
    image: image?.startsWith("/api/avatar")
      ? `/api/admin/avatar/${user.id}`
      : (image ?? undefined),
    titles: _count.items,
    joinedAt: createdAt.getTime(),
    sharedGroups: _count.groups,
  }));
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

export async function blockedEmails() {
  const rows = await db.blockedEmail.findMany({
    orderBy: { createdAt: "desc" },
  });
  return rows.map((row) => row.email);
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
