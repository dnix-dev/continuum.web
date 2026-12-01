// Browser only.
import { AVATAR_SIZE } from "@/lib/avatars";
import { POSTER_HEIGHT, POSTER_WIDTH } from "@/lib/posters";

/**
 * A small JPEG made from any picture: trimmed to shape from the middle, and
 * never enlarged. The photo's other details (such as location) are dropped.
 */
async function shrink(
  file: File,
  maxWidth: number,
  maxHeight: number,
): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const ratio = maxWidth / maxHeight;
    const width = Math.min(image.naturalWidth, image.naturalHeight * ratio);
    const height = width / ratio;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(Math.min(maxWidth, width));
    canvas.height = Math.round(canvas.width / ratio);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no canvas");
    context.drawImage(
      image,
      (image.naturalWidth - width) / 2,
      (image.naturalHeight - height) / 2,
      width,
      height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    return await new Promise((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("no picture"))),
        "image/jpeg",
        0.85,
      ),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const shrinkToPoster = (file: File) =>
  shrink(file, POSTER_WIDTH, POSTER_HEIGHT);

export const shrinkToAvatar = (file: File) =>
  shrink(file, AVATAR_SIZE, AVATAR_SIZE);
