// Browser-side image preparation: photos are resized (and covers cropped) before upload, so the
// website serves small WebP files however large the original was.

export type LoadedImage = { img: HTMLImageElement; url: string; width: number; height: number };

export async function loadImage(file: File): Promise<LoadedImage | string> {
  if (!file.type.startsWith("image/")) return "Choose an image file (JPG, PNG or WebP).";
  if (file.size > 25 * 1024 * 1024) return "That image is over 25 MB. Choose a smaller one.";
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } catch {
    URL.revokeObjectURL(url);
    return "That image couldn't be opened. Try a JPG or PNG.";
  }
  return { img, url, width: img.naturalWidth, height: img.naturalHeight };
}

export async function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  const encode = (type: string, quality: number) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  const webp = await encode("image/webp", 0.85);
  // Some browsers can't encode WebP and quietly return PNG; JPEG is smaller then.
  return webp?.type === "image/webp" ? webp : encode("image/jpeg", 0.85);
}

/** Scale an image down to at most `maxWidth` pixels wide, keeping its shape. */
export async function resizeImage(source: LoadedImage, maxWidth = 1600): Promise<Blob | null> {
  const scale = Math.min(1, maxWidth / source.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * scale));
  canvas.height = Math.max(1, Math.round(source.height * scale));
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.imageSmoothingQuality = "high";
  context.drawImage(source.img, 0, 0, canvas.width, canvas.height);
  return canvasToBlob(canvas);
}

export const blobName = (blob: Blob) => (blob.type === "image/webp" ? "image.webp" : "image.jpg");
