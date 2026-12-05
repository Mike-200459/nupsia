/**
 * Store de contenu editable depuis le panel admin.
 * Stocke en localStorage. Chaque page lit depuis ce store au rendu.
 */

const STORAGE_KEY = "nupsia-content-v1";

export interface SiteContent {
  // Page d'accueil
  heroTitle: string;
  heroSubtitle: string;
  creatorBio: string;
  refundGuarantee: string;

  // Contact
  whatsappDisplay: string;
  whatsappDigits: string;
  tiktokUrl: string;
  instagramUrl: string;
  contactEmail: string;

  // Pages legales (texte brut, sections separees par \n\n## )
  conditionsDeVente: string;
  mentionsLegales: string;
  politiqueConfidentialite: string;
  politiqueRemboursement: string;

  // FAQ (serialisee en JSON)
  faqItems: Array<{ id: string; question: string; answer: string }>;
}

const DEFAULT_CONTENT: SiteContent = {
  heroTitle: "Organise le mariage de tes reves en gardant le controle de ton budget.",
  heroSubtitle:
    "Des kits prets a l'emploi pour savoir combien depenser, a qui payer et quand. Meme avec un petit budget, meme a distance.",
  creatorBio: "Je m'appelle Pyrrhus DOVONOU, Developpement web",
  refundGuarantee: "[A REMPLIR : garantie ou politique de remboursement]",

  whatsappDisplay: "[NUMERO]",
  whatsappDigits: "",
  tiktokUrl: "#tiktok-a-remplir",
  instagramUrl: "#instagram-a-remplir",
  contactEmail: "contact@nupsia.com",

  conditionsDeVente: `## 1. Produits proposes
Nupsia propose des kits numeriques d'organisation de mariage (fichiers Excel / Google Sheets, guides PDF, modeles Canva et plannings). Aucun produit physique n'est expedie.

## 2. Prix et paiement
Les prix sont indiques en FCFA avec une estimation en euros a titre indicatif. La commande et le paiement s'effectuent directement sur la plateforme Chariow (Mobile Money ou carte bancaire). Nupsia ne collecte et ne stocke aucune donnee bancaire.

## 3. Livraison des fichiers
Apres validation du paiement sur Chariow, le lien de telechargement est envoye par email.

## 4. Droit d'utilisation
Chaque kit achete est destine a un usage personnel et non commercial. Pour toute question, contactez-nous sur WhatsApp.`,

  mentionsLegales: `## Editeur du site
Le site Nupsia est edite par : [A REMPLIR : ton nom complet ou nom de ton entreprise], [A REMPLIR : statut juridique si applicable], domicilie a [A REMPLIR : ville et pays].

Contact : WhatsApp [NUMERO] - Email : [A REMPLIR : ton adresse email].

## Hebergement
Ce site est heberge par [A REMPLIR : nom et coordonnees de l'hebergeur].

## Propriete intellectuelle
Les textes, fichiers, modeles et supports numeriques proposes sur Nupsia sont reserves a un usage personnel. Toute revente, partage public ou redistribution sans accord ecrit est interdit.`,

  politiqueConfidentialite: `## 1. Donnees collectees sur ce site
Ce site vitrine ne dispose pas de compte utilisateur et ne traite aucun paiement directement. Les achats sont realises sur Chariow, selon la politique de confidentialite de Chariow.

## 2. Echanges par WhatsApp ou email
Si tu nous contactes par WhatsApp ou par email, tes coordonnees servent uniquement a repondre a tes questions et a assurer le support apres achat.

## 3. Tes droits
Tu peux demander a tout moment la suppression de nos echanges ou de tes coordonnees en nous ecrivant a [A REMPLIR : ton adresse email].`,

  politiqueRemboursement: `## Conditions de remboursement
[A REMPLIR : garantie ou politique de remboursement, seulement si je peux la tenir, par ex. 7 jours.]

## Probleme technique ou lien non recu
Si tu rencontres un souci pour telecharger ou ouvrir ton kit apres le paiement sur Chariow, ecris-nous sur WhatsApp ou par email avec la preuve de paiement : nous t'aiderons rapidement.`,

  faqItems: [
    { id: "reception", question: "Comment je recois mon kit ?", answer: "Apres le paiement sur Chariow, tu recois un email avec le lien de telechargement." },
    { id: "paiement", question: "Comment puis-je payer ?", answer: "Mobile Money (MTN, Moov, Orange Money, Wave selon ton pays) ou carte bancaire, via Chariow." },
    { id: "etranger", question: "Je suis en France ou ailleurs, je peux acheter ?", answer: "Oui, tu peux payer par carte, le prix est converti automatiquement." },
    { id: "telephone", question: "Le tableau marche sur telephone ?", answer: "Oui avec Google Sheets ou Excel mobile (gratuit)." },
    { id: "canva", question: "Dois-je avoir Canva ?", answer: "Oui, un compte gratuit suffit." },
    { id: "remboursement", question: "Et si le kit ne me convient pas ?", answer: "[A REMPLIR selon ma politique de remboursement]" },
    { id: "contact", question: "Comment vous contacter ?", answer: "Via WhatsApp ou email." },
  ],
};

let cachedContent: SiteContent | null = null;

export function getContent(): SiteContent {
  if (typeof window === "undefined") return DEFAULT_CONTENT;
  
  if (cachedContent) return cachedContent;
  
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedContent = DEFAULT_CONTENT;
      return DEFAULT_CONTENT;
    }
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    cachedContent = { ...DEFAULT_CONTENT, ...parsed };
    return cachedContent;
  } catch {
    cachedContent = DEFAULT_CONTENT;
    return DEFAULT_CONTENT;
  }
}

export function saveContent(data: SiteContent): void {
  if (typeof window === "undefined") return;
  cachedContent = data;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent("nupsia-content-updated", { detail: data }));
  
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
      const { getAdminStore } = await import("./admin-store");
      
      const siteContent = getContent();
      const adminStore = getAdminStore();
      
      await savePersistentData({
        adminStore,
        siteContent,
        lastUpdated: new Date().toISOString(),
      });
      
      console.log("✅ Contenu synchronisé sur Cloudinary");
      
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

export function subscribeContent(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const handler = () => {
    cachedContent = null; // Invalider le cache
    listener();
  };
  const storageHandler = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedContent = null; // Invalider le cache
      listener();
    }
  };
  window.addEventListener("nupsia-content-updated", handler);
  window.addEventListener("storage", storageHandler);
  return () => {
    window.removeEventListener("nupsia-content-updated", handler);
    window.removeEventListener("storage", storageHandler);
  };
}

/** Parse "## Titre\nContenu\n\n## Titre2\nContenu2" en sections */
export function parseSections(text: string): Array<{ title: string; body: string }> {
  return text
    .split(/\n##\s+/)
    .filter(Boolean)
    .map((block) => {
      const [title, ...rest] = block.split("\n");
      return { title: (title ?? "").trim(), body: rest.join("\n").trim() };
    });
}
