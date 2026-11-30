// Browser only.
import { POSTER_HEIGHT, POSTER_WIDTH } from "@/lib/posters";

/**
 * A poster-sized JPEG made from any picture: trimmed to 2:3 from the middle,
 * and never enlarged. The photo's other details (such as location) are dropped.
 */
export async function shrinkToPoster(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const ratio = POSTER_WIDTH / POSTER_HEIGHT;
    const width = Math.min(image.naturalWidth, image.naturalHeight * ratio);
    const height = width / ratio;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(Math.min(POSTER_WIDTH, width));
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
