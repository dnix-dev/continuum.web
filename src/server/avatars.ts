// Changing a profile picture. `userId` comes from the session only.
import { avatarPath, isPreset, MAX_AVATAR_BYTES } from "@/lib/avatars";
import { db } from "@/server/db";
import { isJpeg } from "@/server/library/posters";

/** A drawing, or with `null` no picture. Any upload is removed. */
export async function choosePreset(userId: string, preset: string | null) {
  if (preset !== null && !isPreset(preset)) throw new Error("not an avatar");
  const image = preset && avatarPath(preset);
  await db.$transaction([
    db.userAvatar.deleteMany({ where: { userId } }),
    db.user.update({ where: { id: userId }, data: { image } }),
  ]);
  return image;
}

export async function uploadAvatar(
  userId: string,
  data: Uint8Array<ArrayBuffer>,
) {
  if (!isJpeg(data) || data.length > MAX_AVATAR_BYTES) {
    throw new Error("not a small JPEG");
  }
  // The version makes browsers fetch a replaced picture.
  const image = `/api/avatar?v=${Date.now()}`;
  await db.$transaction([
    db.userAvatar.upsert({
      where: { userId },
      create: { userId, data },
      update: { data },
    }),
    db.user.update({ where: { id: userId }, data: { image } }),
  ]);
  return image;
}
