// Fills a LOCAL development database from the front end's sample data.
// Safe to run again: it replaces the sample account and sample catalog only.
import { existsSync } from "node:fs";
import { hashPassword } from "better-auth/crypto";
import { dummyGroups, dummyLibrary, dummyUser } from "@/data/dummy";
import { Source, type MediaType } from "@/generated/prisma/enums";
import type { Entry, MediaItem } from "@/types/media";

if (existsSync(".env")) process.loadEnvFile(".env");

const host = new URL(process.env.DATABASE_URL ?? "").hostname;
if (!["localhost", "127.0.0.1"].includes(host)) {
  throw new Error(`Refusing to seed a database that isn't local (${host}).`);
}

// Only ever used on a local database (checked above).
const SAMPLE_PASSWORD = "continuum-sample";
const SPACING = 1000;
const toType = (type: MediaItem["type"]) => type.toUpperCase() as MediaType;
const toDate = (iso?: string) => (iso ? new Date(iso) : null);

async function main() {
  const { db } = await import("@/server/db");

  await db.$transaction(
    async (tx) => {
      // Deleting the user cascades to everything private to them.
      await tx.user.deleteMany({ where: { email: dummyUser.email } });
      // Sample titles nobody else is tracking.
      await tx.catalogTitle.deleteMany({
        where: { source: Source.SAMPLE, items: { none: {} } },
      });

      const user = await tx.user.create({
        data: { email: dummyUser.email, name: dummyUser.name },
      });
      await tx.account.create({
        data: {
          id: `sample-${user.id}`,
          userId: user.id,
          accountId: user.id,
          providerId: "credential",
          password: await hashPassword(SAMPLE_PASSWORD),
        },
      });

      const groupIds = new Map<string, string>();
      for (const [key, name] of Object.entries(dummyGroups)) {
        const group = await tx.group.create({
          data: { userId: user.id, name },
        });
        groupIds.set(key, group.id);
      }

      // Earlier titles get later times, which keeps the sample's order. Grouped
      // ones use their sample progress dates, so the group shows the right part.
      const base = Date.now();
      const untouched = Date.UTC(2026, 0, 1);
      for (const [position, item] of dummyLibrary.entries()) {
        const shared = {
          userId: user.id,
          groupId: item.groupId ? groupIds.get(item.groupId) : null,
          tag: item.tag,
          notes: item.notes,
          progressAt: item.progressAt ? new Date(item.progressAt) : null,
          updatedAt: new Date(
            item.progressAt ?? (item.groupId ? untouched : base) - position,
          ),
        };
        const sortKeyAt = (index: number) => (index + 1) * SPACING;
        const kept = (entry: Entry) => ({
          season: entry.season,
          number: entry.number,
        });

        if (item.custom) {
          // No catalog: every entry belongs to the user.
          await tx.libraryItem.create({
            data: {
              ...shared,
              type: toType(item.type),
              title: item.title,
              year: item.year,
              entries: {
                create: item.entries.map((entry, index) => ({
                  ...kept(entry),
                  title: entry.title,
                  sortKey: sortKeyAt(index),
                  watched: entry.watched,
                })),
              },
            },
          });
          continue;
        }

        const catalog = await tx.catalogTitle.create({
          data: {
            source: Source.SAMPLE,
            externalId: `seed:${item.id}`,
            type: toType(item.type),
            title: item.title,
            year: item.year,
            fetchedAt: new Date(),
          },
        });
        await tx.catalogEntry.createMany({
          data: item.entries.map((entry, index) => ({
            ...kept(entry),
            titleId: catalog.id,
            externalId: entry.id,
            title: entry.title,
            releaseDate: toDate(entry.releaseDate),
            sortKey: sortKeyAt(index),
          })),
        });
        const catalogEntries = await tx.catalogEntry.findMany({
          where: { titleId: catalog.id },
          select: { id: true, externalId: true },
        });
        const ids = new Map(catalogEntries.map((e) => [e.externalId, e.id]));

        // Only watched entries need a row of the user's own.
        await tx.libraryItem.create({
          data: {
            ...shared,
            catalogTitleId: catalog.id,
            entries: {
              create: item.entries
                .filter((entry) => entry.watched)
                .map((entry) => ({
                  ...kept(entry),
                  catalogEntryId: ids.get(entry.id),
                  watched: true,
                })),
            },
          },
        });
      }
    },
    { timeout: 60_000 },
  );

  const [titles, catalogEntries, userEntries] = await Promise.all([
    db.libraryItem.count(),
    db.catalogEntry.count(),
    db.userEntry.count(),
  ]);
  console.log(
    `Seeded ${titles} library titles, ${catalogEntries} catalog entries, ${userEntries} user entries.`,
  );
  await db.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
