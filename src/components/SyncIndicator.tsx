/**
 * Indicateur de synchronisation avec Cloudinary
 */

import { useEffect, useState } from "react";
import { Cloud, CloudOff, Check } from "lucide-react";

export function SyncIndicator() {
  const [status, setStatus] = useState<"idle" | "syncing" | "synced" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Écouter les événements de sauvegarde
    const handleSyncStart = () => {
      setStatus("syncing");
      setMessage("Synchronisation...");
    };

    const handleSyncSuccess = () => {
      setStatus("synced");
      setMessage("Sauvegardé sur Cloudinary");
      setTimeout(() => setStatus("idle"), 3000);
    };

    const handleSyncError = (e: Event) => {
      const customEvent = e as CustomEvent<{ error: string }>;
      setStatus("error");
      setMessage(customEvent.detail?.error || "Erreur de synchronisation");
      setTimeout(() => setStatus("idle"), 5000);
    };

    window.addEventListener("nupsia-sync-start", handleSyncStart);
    window.addEventListener("nupsia-sync-success", handleSyncSuccess);
    window.addEventListener("nupsia-sync-error", handleSyncError);

    return () => {
      window.removeEventListener("nupsia-sync-start", handleSyncStart);
      window.removeEventListener("nupsia-sync-success", handleSyncSuccess);
      window.removeEventListener("nupsia-sync-error", handleSyncError);
    };
  }, []);

  if (status === "idle") return null;

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ${
        status === "syncing"
          ? "bg-blue-50 text-blue-700 border border-blue-200"
          : status === "synced"
          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
          : "bg-red-50 text-red-700 border border-red-200"
      }`}
    >
      {status === "syncing" && (
        <>
          <Cloud className="h-4 w-4 animate-pulse" />
          <span>{message}</span>
        </>
      )}
      {status === "synced" && (
        <>
          <Check className="h-4 w-4" />
          <span>{message}</span>
        </>
      )}
      {status === "error" && (
        <>
          <CloudOff className="h-4 w-4" />
          <span>{message}</span>
        </>
      )}
    </div>
  );
}
