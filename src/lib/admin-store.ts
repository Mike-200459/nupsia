import { KITS } from "./site-config";

export type OrderStatus = "Payee" | "A verifier" | "Remboursee";
export type ProductStatus = "Actif" | "Inactif";

export interface AdminOrder {
  id: string;
  customer: string;
  email: string;
  kit: string;
  amount: number;
  date: string;
  status: OrderStatus;
}

export interface AdminProduct {
  id: string;
  name: string;
  price: number;
  status: ProductStatus;
  chariowUrl: string;
  features: string[];
}

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface AdminMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
  unread: boolean;
}

export interface AdminSettings {
  siteName: string;
  contactEmail: string;
  whatsappDigits: string;
  chariowLinks: Record<string, string>;
}

export interface AdminStoreData {
  orders: AdminOrder[];
  products: AdminProduct[];
  customers: AdminCustomer[];
  messages: AdminMessage[];
  settings: AdminSettings;
}

export const ADMIN_STORE_KEY = "nupsia-admin-store-v1";

const initialData: AdminStoreData = {
  orders: [],
  products: [],
  customers: [],
  messages: [],
  settings: {
    siteName: "Nupsia",
    contactEmail: "",
    whatsappDigits: "",
    chariowLinks: {},
  },
};

/** Construit les donnees par defaut en pre-chargeant les kits de site-config */
export function buildDefaultData(): AdminStoreData {
  const products: AdminProduct[] = KITS.map((kit) => ({
    id: kit.id,
    name: kit.name,
    price: parsePriceFcfa(kit.priceFcfa),
    status: "Actif" as ProductStatus,
    chariowUrl: kit.chariowUrl,
    features: [...kit.features],
  }));
  return { ...initialData, products };
}

/** Extrait le nombre depuis "10 000 FCFA" -> 10000 */
function parsePriceFcfa(str: string): number {
  const digits = str.replace(/\s/g, "").replace(/FCFA/i, "").trim();
  const n = Number(digits);
  return Number.isFinite(n) ? n : 0;
}

export function getAdminStore(): AdminStoreData {
  if (typeof window === "undefined") return initialData;
  try {
    const stored = window.localStorage.getItem(ADMIN_STORE_KEY);
    if (!stored) {
      // Premier lancement : pre-charge les kits depuis site-config
      const defaultData = buildDefaultData();
      window.localStorage.setItem(ADMIN_STORE_KEY, JSON.stringify(defaultData));
      return structuredClone(defaultData);
    }
    const parsed = JSON.parse(stored) as Partial<AdminStoreData>;
    const products = Array.isArray(parsed.products) ? parsed.products : [];
    const defaults = buildDefaultData();
    return {
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      // Si aucun produit encore (store vide), injecte les kits par defaut
      products: products.length > 0 ? products : defaults.products,
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      settings: { ...initialData.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return structuredClone(initialData);
  }
}

export function saveAdminStore(data: AdminStoreData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ADMIN_STORE_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("nupsia-admin-store-updated", { detail: data }));
  
  // Sauvegarder sur Cloudinary de manière asynchrone
  syncToCloudinary();
}

// Fonction pour synchroniser vers Cloudinary (debounced)
let syncTimeout: NodeJS.Timeout | null = null;
function syncToCloudinary() {
  if (syncTimeout) clearTimeout(syncTimeout);
  
  syncTimeout = setTimeout(async () => {
    try {
      // Émettre événement de début
      window.dispatchEvent(new CustomEvent("nupsia-sync-start"));
      
      const { savePersistentData } = await import("./persistent-store");
      const { getContent } = await import("./content-store");
      
      const adminStore = getAdminStore();
      const siteContent = getContent();
      
      await savePersistentData({
        adminStore,
        siteContent,
        lastUpdated: new Date().toISOString(),
      });
      
      console.log("✅ Données synchronisées sur Cloudinary");
      
      // Émettre événement de succès
      window.dispatchEvent(new CustomEvent("nupsia-sync-success"));
    } catch (error) {
      console.error("❌ Erreur synchronisation Cloudinary:", error);
      
      // Émettre événement d'erreur
      window.dispatchEvent(
        new CustomEvent("nupsia-sync-error", {
          detail: { error: error instanceof Error ? error.message : "Erreur inconnue" },
        })
      );
    }
  }, 2000); // Attend 2 secondes après la dernière modification
}

export function subscribeAdminStore(listener: (data: AdminStoreData) => void): () => void {
  if (typeof window === "undefined") return () => undefined;

  const handleCustom = (event: Event) => {
    const customEvent = event as CustomEvent<AdminStoreData>;
    if (customEvent.detail) listener(customEvent.detail);
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key === ADMIN_STORE_KEY) listener(getAdminStore());
  };

  window.addEventListener("nupsia-admin-store-updated", handleCustom);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener("nupsia-admin-store-updated", handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}

export function formatFcfa(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(amount)} FCFA`;
}

export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function formatDate(value: string = new Date().toISOString()): string {
  return new Date(value).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
