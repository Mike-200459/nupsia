/**
 * Tracking leger cote client — stocke les evenements dans localStorage.
 * Aucun cookie, aucun serveur, aucune dependance externe.
 *
 * Evenements suivis :
 *   - page_view       : chaque visite de page
 *   - kit_click       : clic sur un bouton "Acheter" vers Chariow
 *   - whatsapp_click  : clic sur le bouton WhatsApp
 */

export type EventType = "page_view" | "kit_click" | "whatsapp_click";

export interface AnalyticsEvent {
  type: EventType;
  page: string;       // pathname
  meta?: string;      // ex: kit id pour kit_click
  ts: number;         // Date.now()
}

const STORAGE_KEY = "nupsia-analytics-v1";
const MAX_EVENTS = 5000; // evite de saturer localStorage

function readEvents(): AnalyticsEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as AnalyticsEvent[];
  } catch {
    return [];
  }
}

function writeEvents(events: AnalyticsEvent[]): void {
  if (typeof window === "undefined") return;
  // garde seulement les MAX_EVENTS plus recents
  const trimmed = events.length > MAX_EVENTS ? events.slice(-MAX_EVENTS) : events;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

export function trackEvent(type: EventType, meta?: string): void {
  if (typeof window === "undefined") return;
  const events = readEvents();
  events.push({ type, page: window.location.pathname, meta, ts: Date.now() });
  writeEvents(events);
  // notifie le panel si ouvert dans un autre onglet
  window.dispatchEvent(new CustomEvent("nupsia-analytics-updated"));
}

export function getAllEvents(): AnalyticsEvent[] {
  return readEvents();
}

/** Filtre les evenements dans une fenetre temporelle */
function since(events: AnalyticsEvent[], ms: number): AnalyticsEvent[] {
  const cutoff = Date.now() - ms;
  return events.filter((e) => e.ts >= cutoff);
}

const H = 3_600_000;
const D = 24 * H;
const W = 7 * D;

export interface AnalyticsSummary {
  /** Vues de la page d'accueil */
  views24h: number;
  views7d: number;
  viewsTotal: number;
  /** Vues par heure sur les 24 dernieres heures (24 valeurs, index 0 = heure la plus ancienne) */
  viewsByHour: number[];
  /** Vues par jour sur les 7 derniers jours (7 valeurs, index 0 = le plus ancien) */
  viewsByDay: number[];
  /** Clics Chariow (tous kits) */
  kitClicks24h: number;
  kitClicks7d: number;
  kitClicksTotal: number;
  /** Clics par kit: { essentiel: n, complet: n, diaspora: n } */
  kitClicksById: Record<string, number>;
  /** Clics WhatsApp */
  waClicks24h: number;
  waClicks7d: number;
  waClicksTotal: number;
  /** Taux de conversion approx: clics kit / vues */
  conversionRate: number;
  /** Repartition mobile vs desktop (heuristique sur userAgent) */
  mobileRatio: number; // 0–1, NaN si inconnu
}

export function computeSummary(): AnalyticsSummary {
  const all = readEvents();
  const all24 = since(all, D);
  const all7d = since(all, W);

  const views = all.filter((e) => e.type === "page_view");
  const views24 = since(views, D);
  const views7d = since(views, W);
  const kits = all.filter((e) => e.type === "kit_click");
  const kits24 = since(kits, D);
  const kits7d = since(kits, W);
  const wa = all.filter((e) => e.type === "whatsapp_click");
  const wa24 = since(wa, D);
  const wa7d = since(wa, W);

  // Vues par heure (24 dernieres heures)
  const viewsByHour = Array.from({ length: 24 }, (_, i) => {
    const start = Date.now() - (23 - i + 1) * H;
    const end = Date.now() - (23 - i) * H;
    return views.filter((e) => e.ts >= start && e.ts < end).length;
  });

  // Vues par jour (7 derniers jours)
  const viewsByDay = Array.from({ length: 7 }, (_, i) => {
    const start = Date.now() - (6 - i + 1) * D;
    const end = Date.now() - (6 - i) * D;
    return views.filter((e) => e.ts >= start && e.ts < end).length;
  });

  // Clics par kit
  const kitClicksById: Record<string, number> = {};
  for (const e of kits) {
    if (e.meta) kitClicksById[e.meta] = (kitClicksById[e.meta] ?? 0) + 1;
  }

  const conversionRate = views24.length > 0 ? kits24.length / views24.length : 0;

  return {
    views24h: views24.length,
    views7d: views7d.length,
    viewsTotal: views.length,
    viewsByHour,
    viewsByDay,
    kitClicks24h: kits24.length,
    kitClicks7d: kits7d.length,
    kitClicksTotal: kits.length,
    kitClicksById,
    waClicks24h: wa24.length,
    waClicks7d: wa7d.length,
    waClicksTotal: wa.length,
    conversionRate,
    mobileRatio: NaN,
  };
}

export function clearAnalytics(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent("nupsia-analytics-updated"));
}

/** Renvoie la salutation selon l'heure */
export function getGreeting(name: string, views24h: number): string {
  const hour = new Date().getHours();
  let greet: string;
  let period: string;

  if (hour >= 6 && hour < 12) {
    greet = "Bonjour";
    period = `vous avez fait ${views24h} vue${views24h !== 1 ? "s" : ""} ce matin`;
  } else if (hour >= 12 && hour < 18) {
    greet = "Bon apres-midi";
    period = `vous avez fait ${views24h} vue${views24h !== 1 ? "s" : ""} aujourd'hui`;
  } else if (hour >= 18 && hour < 24) {
    greet = "Bonsoir";
    period = `vous avez fait ${views24h} vue${views24h !== 1 ? "s" : ""} aujourd'hui`;
  } else {
    greet = "Bonne nuit";
    period = `vous avez fait ${views24h} vue${views24h !== 1 ? "s" : ""} cette nuit`;
  }

  return `${greet} ${name}, ${period}`;
}
