/**
 * API pour gérer les médias incluant le logo
 */

export type MediaKey = "heroCouple" | "creatorPortrait" | "budgetPreview" | "logo";

export interface MediaStore {
  heroCouple: string;
  creatorPortrait: string;
  budgetPreview: string;
  logo: string;
}

const STORAGE_KEY = "nupsia-media-urls";

// Images par défaut
const DEFAULT_IMAGES: MediaStore = {
  heroCouple: "/images/default/heroCouple.jpg",
  creatorPortrait: "/images/default/creatorPortrait.jpg",
  budgetPreview: "/images/default/budgetPreview.jpg",
  logo: "/images/default/logo.png",
};

export async function loadMedia(): Promise<MediaStore> {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return { ...DEFAULT_IMAGES, ...parsed };
    } catch {
      // En cas d'erreur, utiliser les images par défaut
    }
  }

  return DEFAULT_IMAGES;
}

export async function saveMedia(key: MediaKey, dataUrl: string): Promise<void> {
  const response = await fetch("/api/upload-media", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, dataUrl }),
  });

  if (!response.ok) {
    throw new Error("Échec de la sauvegarde du média");
  }

  const result = await response.json();

  const currentMedia = await loadMedia();
  currentMedia[key] = result.url;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(currentMedia));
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
