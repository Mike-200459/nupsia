export type MediaKey = "heroCouple" | "creatorPortrait" | "budgetPreview";

export const MEDIA_STORAGE_PREFIX = "nupsia-media:";

export function getStoredMedia(key: MediaKey): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(`${MEDIA_STORAGE_PREFIX}${key}`) ?? "";
}

export function saveStoredMedia(key: MediaKey, value: string): void {
  if (typeof window === "undefined") return;
  if (value) {
    window.localStorage.setItem(`${MEDIA_STORAGE_PREFIX}${key}`, value);
  } else {
    window.localStorage.removeItem(`${MEDIA_STORAGE_PREFIX}${key}`);
  }
  window.dispatchEvent(new CustomEvent("nupsia-media-changed", { detail: { key, value } }));
}

export async function prepareImageFile(file: File, maxWidth = 1600): Promise<string> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Impossible de lire cette image."));
      element.src = objectUrl;
    });

    const scale = Math.min(1, maxWidth / image.naturalWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Redimensionnement indisponible.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL("image/webp", 0.82);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
