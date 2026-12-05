/**
 * Système de sauvegarde persistante via Cloudinary
 * Toutes les données modifiables de l'admin sont stockées sur Cloudinary
 */

import type { AdminStoreData } from "./admin-store";
import type { SiteContent } from "./content-store";

export interface PersistentData {
  adminStore: AdminStoreData;
  siteContent: SiteContent;
  lastUpdated: string;
}

const CLOUDINARY_DATA_KEY = "nupsia-data";
const LOCAL_CACHE_KEY = "nupsia-persistent-cache";

/**
 * Charge les données depuis Cloudinary (ou cache local)
 */
export async function loadPersistentData(): Promise<PersistentData | null> {
  try {
    // Essayer de charger depuis Cloudinary
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    if (cloudName) {
      const url = `https://res.cloudinary.com/${cloudName}/raw/upload/${CLOUDINARY_DATA_KEY}.json`;
      const response = await fetch(url + `?t=${Date.now()}`);
      
      if (response.ok) {
        const data = await response.json();
        // Sauvegarder dans le cache local
        localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(data));
        return data;
      }
    }
  } catch (error) {
    console.warn("Impossible de charger depuis Cloudinary:", error);
  }

  // Fallback : charger depuis le cache local
  try {
    const cached = localStorage.getItem(LOCAL_CACHE_KEY);
    if (cached) {
      return JSON.parse(cached);
    }
  } catch (error) {
    console.warn("Impossible de charger depuis le cache:", error);
  }

  return null;
}

/**
 * Sauvegarde les données sur Cloudinary
 */
export async function savePersistentData(data: PersistentData): Promise<void> {
  // Mettre à jour la date
  data.lastUpdated = new Date().toISOString();

  // Sauvegarder d'abord dans le cache local
  localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(data));

  // Upload vers Cloudinary via l'API
  try {
    const response = await fetch("/api/upload-data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data }),
    });

    if (!response.ok) {
      throw new Error("Échec de la sauvegarde sur Cloudinary");
    }

    console.log("✅ Données sauvegardées sur Cloudinary");
  } catch (error) {
    console.error("❌ Erreur sauvegarde Cloudinary:", error);
    throw error;
  }
}

/**
 * Fusionne les données chargées avec les données par défaut
 */
export function mergePersistentData(
  loaded: PersistentData | null,
  defaultAdmin: AdminStoreData,
  defaultContent: SiteContent
): { adminStore: AdminStoreData; siteContent: SiteContent } {
  if (!loaded) {
    return { adminStore: defaultAdmin, siteContent: defaultContent };
  }

  return {
    adminStore: { ...defaultAdmin, ...loaded.adminStore },
    siteContent: { ...defaultContent, ...loaded.siteContent },
  };
}
