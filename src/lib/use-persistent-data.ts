/**
 * Hook React pour charger les données persistantes depuis Cloudinary au démarrage
 */

import { useEffect, useState } from "react";
import { loadPersistentData, mergePersistentData } from "./persistent-store";
import { getAdminStore, saveAdminStore, buildDefaultData } from "./admin-store";
import { getContent, saveContent } from "./content-store";

export function usePersistentData() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadData() {
      try {
        console.log("🔄 Chargement des données depuis Cloudinary...");
        
        const persistentData = await loadPersistentData();
        
        if (!mounted) return;

        if (persistentData) {
          console.log("✅ Données chargées depuis Cloudinary");
          
          // Fusionner avec les données par défaut
          const defaultAdmin = buildDefaultData();
          const defaultContent = getContent();
          
          const merged = mergePersistentData(
            persistentData,
            defaultAdmin,
            defaultContent
          );

          // Sauvegarder dans les stores locaux
          saveAdminStore(merged.adminStore);
          saveContent(merged.siteContent);
        } else {
          console.log("ℹ️ Aucune donnée sur Cloudinary, utilisation des valeurs par défaut");
        }

        setLoading(false);
      } catch (err) {
        console.error("❌ Erreur chargement Cloudinary:", err);
        if (mounted) {
          setError(err instanceof Error ? err.message : "Erreur de chargement");
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      mounted = false;
    };
  }, []);

  return { loading, error };
}
