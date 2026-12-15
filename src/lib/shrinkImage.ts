// Browser only.
import { AVATAR_SIZE, MAX_AVATAR_BYTES } from "@/lib/avatars";
import { MAX_POSTER_BYTES, POSTER_HEIGHT, POSTER_WIDTH } from "@/lib/posters";

// Tried in turn until the picture fits what the server accepts.
const QUALITIES = [0.78, 0.68, 0.58, 0.48];

/**
 * A small JPEG made from any picture: trimmed to shape from the middle, and
 * never enlarged. The photo's other details (such as location) are dropped.
 * Squeezed harder, a step at a time, if it is still over `maxBytes`.
 */
async function shrink(
  file: File,
  maxWidth: number,
  maxHeight: number,
  maxBytes: number,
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
    const encode = (quality: number) =>
      new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("no picture"))),
          "image/jpeg",
          quality,
        ),
      );
    let blob = await encode(QUALITIES[0]);
    for (const quality of QUALITIES.slice(1)) {
      if (blob.size <= maxBytes) break;
      blob = await encode(quality);
    }
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const shrinkToPoster = (file: File) =>
  shrink(file, POSTER_WIDTH, POSTER_HEIGHT, MAX_POSTER_BYTES);

export const shrinkToAvatar = (file: File) =>
  shrink(file, AVATAR_SIZE, AVATAR_SIZE, MAX_AVATAR_BYTES);
