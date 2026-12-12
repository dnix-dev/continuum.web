// For the admin's search boxes: rows whose text holds the typed letters in other
// spacing ("deathnote" for "Death Note"), as the app's own searches do. Spaces
// and punctuation are left out of both sides; three letters at least.
import { plain } from "@/lib/titleMatch";
import { db } from "@/server/db";

// Letters and digits only, so nothing in the pattern is a wildcard.
const pattern = (term: string) => {
  const letters = plain(term);
  return letters.length >= 3 ? `%${letters}%` : undefined;
};

export async function userIdsLoosely(term: string) {
  const like = pattern(term);
  if (!like) return [];
  const rows = await db.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "User"
    WHERE regexp_replace(lower("name"), '[^[:alnum:]]+', '', 'g') LIKE ${like}
       OR regexp_replace(lower("email"), '[^[:alnum:]]+', '', 'g') LIKE ${like}
    LIMIT 500`;
  return rows.map((row) => row.id);
}

export async function groupIdsLoosely(term: string) {
  const like = pattern(term);
  if (!like) return [];
  const rows = await db.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "Group"
    WHERE regexp_replace(lower("name"), '[^[:alnum:]]+', '', 'g') LIKE ${like}
    LIMIT 500`;
  return rows.map((row) => row.id);
}

export async function blockedEmailsLoosely(term: string) {
  const like = pattern(term);
  if (!like) return [];
  const rows = await db.$queryRaw<{ email: string }[]>`
    SELECT "email" FROM "BlockedEmail"
    WHERE regexp_replace(lower("email"), '[^[:alnum:]]+', '', 'g') LIKE ${like}
    LIMIT 500`;
  return rows.map((row) => row.email);
}
