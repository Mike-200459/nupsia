/**
 * CONFIGURATION CENTRALE DE NUPSIA
 * Modifie uniquement ce fichier pour remplacer tes liens Chariow,
 * ton numero WhatsApp, tes reseaux sociaux et les textes [A REMPLIR].
 */

export const SITE_CONFIG = {
  siteName: "Nupsia",
  year: 2026,

  // Remplace par ton numero au format international sans "+" ni espaces (ex: "2290197000000")
  whatsappDisplay: "[NUMERO]",
  whatsappDigits: "", // ex: "2290197000000"
  whatsappMessage: "Bonjour, j'ai une question sur les kits mariage",

  // Reseaux sociaux (remplace par tes URLs completes)
  social: {
    tiktokLabel: "[TIKTOK]",
    tiktokUrl: "#tiktok-a-remplir",
    instagramLabel: "[INSTAGRAM]",
    instagramUrl: "#instagram-a-remplir",
  },

  // Liens Chariow - remplace chaque valeur par le lien exact de ta page produit Chariow
  chariowLinks: {
    essentiel: "[LIEN CHARIOW KIT ESSENTIEL]",
    complet: "[LIEN CHARIOW KIT COMPLET]",
    diaspora: "[LIEN CHARIOW KIT DIASPORA]",
  },

  // Images - laisse vide pour afficher les emplacements propres [IMAGE : ...],
  // puis indique le chemin WebP (ex: "/images/couple.webp") quand tu auras tes photos.
  images: {
    heroCouple: {
      src: "",
      placeholder: "[IMAGE : couple marie africain, lumiere chaude]",
      alt: "Couple marie africain dans une lumiere chaude",
    },
    creatorPortrait: {
      src: "",
      placeholder: "[IMAGE : photo du createur (optionnel)]",
      alt: "Createur de Nupsia",
    },
    budgetPreview: {
      src: "",
      placeholder: "[IMAGE : apercu du tableau Excel]",
      alt: "Apercu du tableau de budget mariage Excel et Google Sheets",
    },
  },

  // Champs [A REMPLIR] sur la page principale
  placeholders: {
    creatorBio:
      " ",
    ebookBudgetExamples:
      "[A REMPLIR : montants des exemples, ex. 500 000 / 1 000 000 / 2 000 000 FCFA]",
    refundGuarantee:
      "[A REMPLIR : garantie ou politique de remboursement, seulement si je peux la tenir, par ex. 7 jours.]",
    faqRefundAnswer: "[A REMPLIR selon ma politique de remboursement]",
    faqDeliveryNote: "[A VERIFIER avec Chariow]",
  },
} as const;

export function getWhatsAppHref(): string {
  const encoded = encodeURIComponent(SITE_CONFIG.whatsappMessage);
  const cleanDigits = SITE_CONFIG.whatsappDigits.replace(/\D/g, "");
  if (!cleanDigits) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${cleanDigits}?text=${encoded}`;
}

export function isExternalReadyUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export interface KitItem {
  id: "essentiel" | "complet" | "diaspora";
  name: string;
  priceFcfa: string;
  priceEur: string;
  tagline: string;
  badge?: string;
  featured?: boolean;
  buttonLabel: string;
  chariowUrl: string;
  features: string[];
}

export const KITS: KitItem[] = [
  {
    id: "essentiel",
    name: "KIT ESSENTIEL",
    priceFcfa: "5 000 FCFA",
    priceEur: "environ 7 EUR",
    tagline: "Pour commencer.",
    buttonLabel: "Obtenir le Kit Essentiel",
    chariowUrl: SITE_CONFIG.chariowLinks.essentiel,
    features: ["Tableau de budget (Excel & Google Sheets)", "Checklist simple d'organisation"],
  },
  {
    id: "complet",
    name: "KIT COMPLET",
    priceFcfa: "10 000 FCFA",
    priceEur: "environ 15 EUR",
    tagline: "Tout ce qu'il faut du debut jusqu'au jour J.",
    badge: "Recommande",
    featured: true,
    buttonLabel: "Obtenir le Kit Complet",
    chariowUrl: SITE_CONFIG.chariowLinks.complet,
    features: [
      "Tout le Kit Essentiel",
      "Ebook Petit budget, grand mariage",
      "Pack de modeles Canva modifiables",
      "Planning mois par mois (12 mois jusqu'au jour J)",
    ],
  },
  {
    id: "diaspora",
    name: "KIT DIASPORA",
    priceFcfa: "20 000 FCFA",
    priceEur: "environ 30 EUR",
    tagline: "Pour organiser depuis l'etranger.",
    buttonLabel: "Obtenir le Kit Diaspora",
    chariowUrl: SITE_CONFIG.chariowLinks.diaspora,
    features: [
      "Tout le Kit Complet",
      "Guide pour organiser son mariage a distance",
      "Conseils pour envoyer de l'argent en securite et eviter les arnaques",
      "Modeles de messages WhatsApp pour negocier avec les prestataires",
    ],
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "reception",
    question: "Comment je recois mon kit ?",
    answer: `Apres le paiement sur Chariow, tu recois un email avec le lien de telechargement. ${SITE_CONFIG.placeholders.faqDeliveryNote}`,
  },
  {
    id: "paiement",
    question: "Comment puis-je payer ?",
    answer:
      "Mobile Money (MTN, Moov, Orange Money, Wave selon ton pays) ou carte bancaire, via Chariow.",
  },
  {
    id: "etranger",
    question: "Je suis en France ou ailleurs, je peux acheter ?",
    answer: "Oui, tu peux payer par carte, le prix est converti automatiquement.",
  },
  {
    id: "telephone",
    question: "Le tableau marche sur telephone ?",
    answer: "Oui avec Google Sheets ou Excel mobile (gratuit).",
  },
  {
    id: "canva",
    question: "Dois-je avoir Canva ?",
    answer: "Oui, un compte gratuit suffit.",
  },
  {
    id: "remboursement",
    question: "Et si le kit ne me convient pas ?",
    answer: SITE_CONFIG.placeholders.faqRefundAnswer,
  },
  {
    id: "contact",
    question: "Comment vous contacter ?",
    answer: `WhatsApp : ${SITE_CONFIG.whatsappDisplay}.`,
  },
];

export const MOBILE_KIT_CAROUSEL_STORAGE_KEY = "nupsia-mobile-kit-carousel";

export interface MobileKitCarouselSettings {
  enabled: boolean;
  delaySeconds: number;
}

export function getMobileKitCarouselSettings(): MobileKitCarouselSettings {
  const fallback: MobileKitCarouselSettings = { enabled: true, delaySeconds: 4 };
  if (typeof window === "undefined") return fallback;

  try {
    const stored = window.localStorage.getItem(MOBILE_KIT_CAROUSEL_STORAGE_KEY);
    if (!stored) return fallback;
    const parsed = JSON.parse(stored) as Partial<MobileKitCarouselSettings>;
    const delaySeconds = Number(parsed.delaySeconds);
    return {
      enabled: parsed.enabled !== false,
      delaySeconds: Number.isFinite(delaySeconds)
        ? Math.min(30, Math.max(1, Math.round(delaySeconds)))
        : fallback.delaySeconds,
    };
  } catch {
    return fallback;
  }
}

export function saveMobileKitCarouselSettings(settings: MobileKitCarouselSettings): void {
  if (typeof window === "undefined") return;
  const normalized = {
    enabled: settings.enabled,
    delaySeconds: Math.min(30, Math.max(1, Math.round(settings.delaySeconds))),
  };
  window.localStorage.setItem(MOBILE_KIT_CAROUSEL_STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new CustomEvent("nupsia-kit-carousel-settings", { detail: normalized }));
}
