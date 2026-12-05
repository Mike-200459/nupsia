import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  BarChart2,
  Download,
  ExternalLink,
  FileText,
  Globe2,
  LayoutDashboard,
  Menu,
  MessageCircle,
  MousePointerClick,
  Package,
  Pencil,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { prepareImageFile, saveMedia, loadMedia, type MediaKey } from "@/lib/media-api";
import { getMobileKitCarouselSettings, saveMobileKitCarouselSettings } from "@/lib/site-config";
import {
  formatDate,
  formatFcfa,
  getAdminStore,
  makeId,
  saveAdminStore,
  subscribeAdminStore,
  buildDefaultData,
  type AdminStoreData,
  type AdminProduct,
} from "@/lib/admin-store";
import {
  computeSummary,
  clearAnalytics,
  getGreeting,
  type AnalyticsSummary,
} from "@/lib/analytics";
import { getContent, saveContent, type SiteContent } from "@/lib/content-store";
import { usePersistentData } from "@/lib/use-persistent-data";
import { SyncIndicator } from "@/components/SyncIndicator";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Administration - Nupsia" },
      { name: "description", content: "Espace d'administration de la plateforme Nupsia." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});

type Section = "apercu" | "analytics" | "produits" | "contenu" | "parametres";

const NAV_ITEMS: Array<{ id: Section; label: string; icon: typeof LayoutDashboard }> = [
  { id: "apercu", label: "Vue d'ensemble", icon: LayoutDashboard },
  { id: "analytics", label: "Statistiques", icon: BarChart2 },
  { id: "produits", label: "Produits", icon: Package },
  { id: "contenu", label: "Contenu", icon: FileText },
  { id: "parametres", label: "Parametres", icon: Settings },
];

// ─── Root ─────────────────────────────────────────────────────────────────────

function AdminPage() {
  const [section, setSection] = useState<Section>("apercu");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [store, setStore] = useState<AdminStoreData>(() => getAdminStore());
  const [stats, setStats] = useState<AnalyticsSummary>(() => computeSummary());
  
  // Charger les données depuis Cloudinary au démarrage
  const { loading: cloudinaryLoading, error: cloudinaryError } = usePersistentData();

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((data: { authenticated?: boolean }) => {
        if (!active) return;
        if (!data.authenticated) { window.location.replace("/admin-login"); return; }
        setAuthChecking(false);
      })
      .catch(() => { if (active) window.location.replace("/admin-login"); });
    return () => { active = false; };
  }, []);

  useEffect(() => subscribeAdminStore(setStore), []);

  useEffect(() => {
    const refresh = () => setStats(computeSummary());
    window.addEventListener("nupsia-analytics-updated", refresh);
    // Rafraichit toutes les 60s
    const id = setInterval(refresh, 60_000);
    return () => { window.removeEventListener("nupsia-analytics-updated", refresh); clearInterval(id); };
  }, []);

  const greeting = getGreeting("Pyrrhus", stats.views24h);
  const title = NAV_ITEMS.find((i) => i.id === section)?.label ?? "Vue d'ensemble";

  if (authChecking || cloudinaryLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f6fa]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            {authChecking ? "Vérification..." : "Chargement des données..."}
          </p>
        </div>
      </div>
    );
  }

  if (cloudinaryError) {
    console.warn("Erreur Cloudinary (non bloquant):", cloudinaryError);
  }

  return (
    <div className="min-h-screen bg-[#f5f6fa] text-foreground lg:flex">
      <SyncIndicator />
      
      {mobileMenu && (
        <button type="button" aria-label="Fermer" onClick={() => setMobileMenu(false)}
          className="fixed inset-0 z-40 bg-black/30 lg:hidden" />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col bg-ink text-ink-foreground transition-transform lg:static lg:w-[248px] lg:shrink-0 lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[72px] items-center justify-between px-5">
          <button type="button" onClick={() => setSection("apercu")} className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary"><ShieldCheck className="h-5 w-5" /></span>
            <span className="font-display text-xl font-extrabold">Nupsia Admin</span>
          </button>
          <button type="button" aria-label="Fermer" onClick={() => setMobileMenu(false)} className="rounded-lg p-2 lg:hidden"><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => { setSection(id); setMobileMenu(false); }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition-colors ${section === id ? "bg-white/12 text-white" : "text-white/65 hover:bg-white/8 hover:text-white"}`}>
              <Icon className="h-[19px] w-[19px]" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="m-3 rounded-2xl border border-white/10 bg-white/[0.05] p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber font-bold text-amber-foreground text-sm">P</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">Pyrrhus DOVONOU</p>
              <p className="truncate text-xs text-white/50">admin@nupsia.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-border bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setMobileMenu(true)} className="rounded-xl border border-border p-2 lg:hidden" aria-label="Menu"><Menu className="h-5 w-5" /></button>
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Administration</p>
              <h1 className="text-xl font-extrabold sm:text-2xl">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" className="hidden items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-bold sm:inline-flex"><Globe2 className="h-4 w-4" /> Voir le site</a>
            <button type="button"
              onClick={async () => { await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin" }); window.location.replace("/admin-login"); }}
              className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-bold"
              aria-label="Deconnexion">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
              <span className="hidden sm:inline">Deconnexion</span>
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          {section === "apercu"    && <OverviewSection setSection={setSection} stats={stats} greeting={greeting} />}
          {section === "analytics" && <AnalyticsSection stats={stats} />}
          {section === "produits"  && <ProductsSection store={store} setStore={setStore} />}
          {section === "contenu"   && <ContentSection />}
          {section === "parametres" && <SettingsSection store={store} setStore={setStore} />}
        </main>
      </div>
    </div>
  );
}

// ─── Shared ───────────────────────────────────────────────────────────────────

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-border bg-white shadow-[0_8px_30px_-18px_rgba(46,42,38,0.22)] ${className}`}>{children}</div>;
}

function StatCard({ label, value, sub, icon: Icon, color }: { label: string; value: string | number; sub?: string; icon: React.ElementType; color: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}><Icon className="h-5 w-5" /></span>
        <span className="text-2xl font-extrabold">{value}</span>
      </div>
      <p className="mt-4 text-sm font-semibold text-foreground">{label}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </Card>
  );
}

// ─── Vue d'ensemble ───────────────────────────────────────────────────────────

function OverviewSection({
  setSection, stats, greeting,
}: { setSection: (s: Section) => void; stats: AnalyticsSummary; greeting: string }) {
  const hour = new Date().getHours();
  const emoji = hour >= 6 && hour < 12 ? "☀️" : hour >= 18 ? "🌙" : "👋";

  const convPct = isNaN(stats.conversionRate) ? "—" : `${Math.round(stats.conversionRate * 100)} %`;

  const topKit = Object.entries(stats.kitClicksById).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="space-y-6">
      {/* Salutation */}
      <Card className="overflow-hidden border-0 bg-gradient-to-r from-primary to-[#d96747] p-6 text-white">
        <p className="text-lg font-semibold text-white/80">
          {emoji} {greeting}
        </p>
        <p className="mt-2 text-sm text-white/65">
          {stats.kitClicks24h} clic{stats.kitClicks24h !== 1 ? "s" : ""} vers Chariow · {stats.waClicks24h} WhatsApp · taux de conversion {convPct}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => setSection("analytics")}
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-bold hover:bg-white/25">
            <BarChart2 className="h-4 w-4" /> Voir les stats
          </button>
          <button type="button" onClick={() => setSection("produits")}
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-bold hover:bg-white/25">
            <Package className="h-4 w-4" /> Mes produits
          </button>
        </div>
      </Card>

      {/* Stats rapides */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Vues aujourd'hui" value={stats.views24h} sub={`${stats.views7d} cette semaine`} icon={Users} color="bg-primary/10 text-primary" />
        <StatCard label="Clics Chariow (24h)" value={stats.kitClicks24h} sub={`${stats.kitClicks7d} cette semaine`} icon={MousePointerClick} color="bg-emerald-soft text-emerald" />
        <StatCard label="Clics WhatsApp (24h)" value={stats.waClicks24h} sub={`${stats.waClicks7d} cette semaine`} icon={MessageCircle} color="bg-amber/20 text-amber-foreground" />
        <StatCard label="Taux de conversion" value={convPct} sub="clics Chariow / vues" icon={TrendingUp} color="bg-surface-tinted text-primary" />
      </div>

      {/* Mini graphique 7 jours */}
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <Card>
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-bold">Vues des 7 derniers jours</h2>
            <p className="text-xs text-muted-foreground">Visites de la page d'accueil</p>
          </div>
          <div className="p-5">
            <MiniBarChart values={stats.viewsByDay} labels={last7DayLabels()} color="bg-primary/80" />
          </div>
        </Card>

        <Card>
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-bold">Clics par kit</h2>
            <p className="text-xs text-muted-foreground">Depuis toujours</p>
          </div>
          <div className="space-y-4 p-5">
            {["essentiel", "complet", "diaspora"].map((id, idx) => {
              const count = stats.kitClicksById[id] ?? 0;
              const total = stats.kitClicksTotal || 1;
              const colors = ["bg-primary", "bg-amber", "bg-emerald"];
              const labels: Record<string, string> = { essentiel: "Kit Essentiel", complet: "Kit Complet", diaspora: "Kit Diaspora" };
              return (
                <div key={id}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-semibold">{labels[id]}</span>
                    <span className="text-muted-foreground">{count} clic{count !== 1 ? "s" : ""}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className={`h-full rounded-full ${colors[idx]}`} style={{ width: `${Math.round((count / total) * 100)}%` }} />
                  </div>
                </div>
              );
            })}
            {stats.kitClicksTotal === 0 && <p className="text-sm text-muted-foreground">Aucun clic encore.</p>}
          </div>
        </Card>
      </div>

      {topKit && (
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber/20 text-amber-foreground"><TrendingUp className="h-5 w-5" /></span>
            <div>
              <p className="font-bold">Kit le plus populaire</p>
              <p className="text-sm text-muted-foreground">
                <strong>{topKit[0]}</strong> avec {topKit[1]} clic{topKit[1] !== 1 ? "s" : ""} vers Chariow
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

// ─── Statistiques detaillees ──────────────────────────────────────────────────

function AnalyticsSection({ stats }: { stats: AnalyticsSummary }) {
  const [confirmClear, setConfirmClear] = useState(false);
  const convPct = isNaN(stats.conversionRate) ? "—" : `${Math.round(stats.conversionRate * 100)} %`;

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Vues totales" value={stats.viewsTotal} sub={`${stats.views7d} cette semaine`} icon={Users} color="bg-primary/10 text-primary" />
        <StatCard label="Clics Chariow (total)" value={stats.kitClicksTotal} sub={`${stats.kitClicks7d} cette semaine`} icon={MousePointerClick} color="bg-emerald-soft text-emerald" />
        <StatCard label="Clics WhatsApp (total)" value={stats.waClicksTotal} sub={`${stats.waClicks7d} cette semaine`} icon={MessageCircle} color="bg-amber/20 text-amber-foreground" />
        <StatCard label="Taux de conversion" value={convPct} sub="sur les 24 dernieres heures" icon={TrendingUp} color="bg-surface-tinted text-primary" />
      </div>

      {/* Graphique vues par heure (24h) */}
      <Card>
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-bold">Vues par heure — 24 dernieres heures</h2>
          <p className="text-xs text-muted-foreground">Chaque barre = 1 heure</p>
        </div>
        <div className="p-5">
          <MiniBarChart values={stats.viewsByHour} labels={last24HLabels()} color="bg-primary/70" tall />
        </div>
      </Card>

      {/* Graphique vues 7 jours */}
      <Card>
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-bold">Vues par jour — 7 derniers jours</h2>
        </div>
        <div className="p-5">
          <MiniBarChart values={stats.viewsByDay} labels={last7DayLabels()} color="bg-primary/80" tall />
        </div>
      </Card>

      {/* Clics par kit */}
      <Card>
        <div className="border-b border-border px-5 py-4">
          <h2 className="font-bold">Clics vers Chariow par kit</h2>
          <p className="text-xs text-muted-foreground">Depuis le debut du tracking</p>
        </div>
        <div className="divide-y divide-border">
          {["essentiel", "complet", "diaspora"].map((id) => {
            const count = stats.kitClicksById[id] ?? 0;
            const labels: Record<string, string> = { essentiel: "Kit Essentiel", complet: "Kit Complet", diaspora: "Kit Diaspora" };
            return (
              <div key={id} className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><MousePointerClick className="h-4 w-4" /></span>
                  <p className="font-semibold">{labels[id]}</p>
                </div>
                <span className="text-lg font-extrabold">{count}</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Reset */}
      <Card className="p-5">
        <h2 className="font-bold text-destructive">Reinitialiser les statistiques</h2>
        <p className="mt-1 text-sm text-muted-foreground">Supprime toutes les donnees de tracking stockees sur cet appareil. Cette action est irreversible.</p>
        {!confirmClear ? (
          <button type="button" onClick={() => setConfirmClear(true)} className="mt-4 rounded-xl border border-destructive/40 px-4 py-2 text-sm font-bold text-destructive hover:bg-destructive/5">
            Reinitialiser
          </button>
        ) : (
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={() => { clearAnalytics(); setConfirmClear(false); }} className="rounded-xl bg-destructive px-4 py-2 text-sm font-bold text-white">
              Confirmer la suppression
            </button>
            <button type="button" onClick={() => setConfirmClear(false)} className="rounded-xl border border-border px-4 py-2 text-sm font-bold">
              Annuler
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─── Mini bar chart ───────────────────────────────────────────────────────────

function MiniBarChart({ values, labels, color, tall = false }: { values: number[]; labels: string[]; color: string; tall?: boolean }) {
  const max = Math.max(...values, 1);
  return (
    <div>
      <div className={`flex items-end justify-between gap-1 rounded-xl bg-surface-tinted/50 px-3 pb-3 pt-6 ${tall ? "h-56" : "h-40"}`}>
        {values.map((v, i) => (
          <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className="text-[9px] font-bold text-muted-foreground">{v > 0 ? v : ""}</span>
            <div className={`w-full rounded-t-md ${color} transition-all`} style={{ height: `${Math.round((v / max) * 100)}%`, minHeight: v > 0 ? "4px" : "0" }} />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between px-1">
        {labels.map((l, i) => (
          <span key={i} className="flex-1 text-center text-[9px] font-medium text-muted-foreground">{l}</span>
        ))}
      </div>
    </div>
  );
}

function last7DayLabels(): string[] {
  const days = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86_400_000);
    return days[d.getDay()] ?? "";
  });
}

function last24HLabels(): string[] {
  return Array.from({ length: 24 }, (_, i) => {
    const h = new Date(Date.now() - (23 - i) * 3_600_000).getHours();
    return i % 4 === 0 ? `${h}h` : "";
  });
}

// ─── Produits ─────────────────────────────────────────────────────────────────

function ProductsSection({ store, setStore }: { store: AdminStoreData; setStore: (s: AdminStoreData) => void }) {
  const [editing, setEditing] = useState<AdminProduct | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [url, setUrl] = useState("");
  const [features, setFeatures] = useState<string[]>([""]);

  function openEditor(product?: AdminProduct) {
    setEditing(product ?? null);
    setName(product?.name ?? "");
    setPrice(product ? String(product.price) : "");
    setUrl(product?.chariowUrl ?? "");
    setFeatures(product?.features && product.features.length > 0 ? [...product.features, ""] : [""]);
    setShowForm(true);
  }

  function cancelEditor() {
    setEditing(null); setShowForm(false);
    setName(""); setPrice(""); setUrl(""); setFeatures([""]);
  }

  function updateFeature(index: number, value: string) {
    const updated = [...features];
    updated[index] = value;
    // Ajoute une ligne vide automatiquement si on remplit la derniere
    if (index === features.length - 1 && value.trim() !== "") {
      updated.push("");
    }
    setFeatures(updated);
  }

  function removeFeature(index: number) {
    setFeatures(features.filter((_, i) => i !== index));
  }

  function saveProduct(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(price);
    if (!name.trim() || !Number.isFinite(amount) || amount < 0) return;
    // Filtre les lignes vides
    const cleanFeatures = features.map((f) => f.trim()).filter(Boolean);
    const product: AdminProduct = {
      id: editing?.id ?? makeId("kit"),
      name: name.trim(), price: amount,
      status: editing?.status ?? "Actif",
      chariowUrl: url.trim(),
      features: cleanFeatures,
    };
    const next = {
      ...store,
      products: editing
        ? store.products.map((p) => p.id === editing.id ? product : p)
        : [...store.products, product],
    };
    saveAdminStore(next); setStore(next); cancelEditor();
  }

  function removeProduct(id: string) {
    if (!window.confirm("Supprimer ce produit ?")) return;
    const next = { ...store, products: store.products.filter((p) => p.id !== id) };
    saveAdminStore(next); setStore(next);
  }

  function toggleStatus(id: string, current: AdminProduct["status"]) {
    const next = {
      ...store,
      products: store.products.map((p) =>
        p.id === id ? { ...p, status: current === "Actif" ? "Inactif" as const : "Actif" as const } : p,
      ),
    };
    saveAdminStore(next); setStore(next);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Les kits Nupsia. Le lien Chariow s'affiche sur le bouton "Acheter" du site.</p>
        <button type="button" onClick={() => openEditor()} className="inline-flex items-center gap-2 rounded-xl btn-brand px-4 py-2.5 text-sm">
          <Plus className="h-4 w-4" /> Nouveau produit
        </button>
      </div>

      {showForm && (
        <Card className="p-5">
          <h3 className="mb-4 font-bold">{editing ? "Modifier le produit" : "Nouveau produit"}</h3>
          <form onSubmit={saveProduct} className="space-y-5">
            {/* Infos de base */}
            <div className="grid gap-4 sm:grid-cols-3">
              <label>
                <span className="mb-1 block text-sm font-bold">Nom *</span>
                <input required value={name} onChange={(e) => setName(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border px-3 text-sm" />
              </label>
              <label>
                <span className="mb-1 block text-sm font-bold">Prix (FCFA) *</span>
                <input required type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border px-3 text-sm" />
              </label>
              <label>
                <span className="mb-1 block text-sm font-bold">Lien de paiement Chariow</span>
                <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://chariow.com/p/..."
                  className="h-11 w-full rounded-xl border border-border px-3 text-sm" />
              </label>
            </div>

            {/* Contenu du kit */}
            <div>
              <span className="mb-2 block text-sm font-bold">Contenu du kit (ce qui est inclus)</span>
              <div className="space-y-2">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span className="shrink-0 text-muted-foreground">•</span>
                    <input
                      value={feature}
                      onChange={(e) => updateFeature(index, e.target.value)}
                      placeholder={index === 0 ? "ex: Tableau de budget Excel" : "Ajouter un element..."}
                      className="h-10 flex-1 rounded-xl border border-border px-3 text-sm outline-none focus:border-primary"
                    />
                    {features.length > 1 && (
                      <button type="button" onClick={() => removeFeature(index)}
                        className="shrink-0 rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive"
                        aria-label="Supprimer">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">Tape dans la derniere ligne pour ajouter automatiquement un element.</p>
            </div>

            <div className="flex gap-2 border-t border-border pt-4">
              <button type="submit" className="rounded-xl btn-brand px-4 py-2.5 text-sm font-bold">Enregistrer</button>
              <button type="button" onClick={cancelEditor} className="rounded-xl border border-border px-4 py-2.5 text-sm font-bold">Annuler</button>
            </div>
          </form>
        </Card>
      )}

      {store.products.length === 0 ? (
        <Card className="p-10 text-center">
          <Package className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-bold">Aucun produit enregistre</p>
          <p className="mt-1 text-sm text-muted-foreground">Les kits Nupsia seront charges automatiquement.</p>
          <button type="button"
            onClick={() => { const next = { ...store, products: buildDefaultData().products }; saveAdminStore(next); setStore(next); }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl btn-brand px-4 py-2.5 text-sm">
            Charger les kits par defaut
          </button>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {store.products.map((product) => (
            <Card key={product.id} className="p-5">
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Package className="h-5 w-5" /></span>
                <div className="flex gap-1">
                  <button type="button" onClick={() => openEditor(product)} className="rounded-lg p-2 text-muted-foreground hover:bg-muted" aria-label="Modifier"><Pencil className="h-4 w-4" /></button>
                  <button type="button" onClick={() => removeProduct(product.id)} className="rounded-lg p-2 text-destructive hover:bg-destructive/5" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <h2 className="mt-5 text-lg font-extrabold">{product.name}</h2>
              <p className="mt-1 font-display text-2xl font-extrabold">{formatFcfa(product.price)}</p>

              {/* Liste du contenu */}
              {product.features.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {product.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <span className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-full bg-emerald-soft text-emerald flex items-center justify-center text-[9px]">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
              )}

              {product.chariowUrl && (
                <a href={product.chariowUrl} target="_blank" rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs text-primary hover:underline">
                  <ExternalLink className="h-3 w-3" /> Lien de paiement
                </a>
              )}

              <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                <button type="button" onClick={() => toggleStatus(product.id, product.status)}
                  className="text-xs font-bold text-muted-foreground underline hover:text-foreground">
                  {product.status === "Actif" ? "Desactiver" : "Activer"}
                </button>
                <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${product.status === "Actif" ? "bg-emerald-soft text-emerald" : "bg-muted text-muted-foreground"}`}>
                  {product.status}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Contenu ──────────────────────────────────────────────────────────────────

type ContentTab = "accueil" | "contact" | "faq" | "legales";

function ContentSection() {
  const [images, setImages] = useState<Record<MediaKey, string>>({ heroCouple: "", creatorPortrait: "", budgetPreview: "" });
  const [uploading, setUploading] = useState<MediaKey | null>(null);
  const [imgError, setImgError] = useState("");
  const [tab, setTab] = useState<ContentTab>("accueil");
  const [content, setContentState] = useState<SiteContent>(() => getContent());
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Charger les images depuis le serveur
    loadMedia().then((media) => {
      setImages({
        heroCouple: media.heroCouple || "",
        creatorPortrait: media.creatorPortrait || "",
        budgetPreview: media.budgetPreview || "",
      });
    });
  }, []);

  function handleSave() {
    saveContent(content);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  function set(field: keyof SiteContent, value: string) {
    setContentState((c) => ({ ...c, [field]: value }));
  }

  async function replaceImage(key: MediaKey, file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setImgError("Choisis un fichier image valide (JPG, PNG ou WebP)."); return; }
    setImgError(""); setUploading(key);
    try {
      const prepared = await prepareImageFile(file);
      await saveMedia(key, prepared);
      setImages((c) => ({ ...c, [key]: prepared }));
      // Dispatcher un événement pour notifier les autres composants
      window.dispatchEvent(new CustomEvent("nupsia-media-changed", { detail: { key, value: prepared } }));
    } catch (err) {
      setImgError(err instanceof Error ? err.message : "Impossible d'enregistrer cette image.");
    } finally { setUploading(null); }
  }

  async function removeImage(key: MediaKey) {
    try {
      await saveMedia(key, "");
      setImages((c) => ({ ...c, [key]: "" }));
      window.dispatchEvent(new CustomEvent("nupsia-media-changed", { detail: { key, value: "" } }));
    } catch (err) {
      setImgError(err instanceof Error ? err.message : "Impossible de supprimer cette image.");
    }
  }

  const tabs: Array<{ id: ContentTab; label: string }> = [
    { id: "accueil", label: "Page d'accueil" },
    { id: "contact", label: "Contact & reseaux" },
    { id: "faq", label: "FAQ" },
    { id: "legales", label: "Pages legales" },
  ];

  const legalPages: Array<{ id: keyof SiteContent; label: string }> = [
    { id: "conditionsDeVente", label: "Conditions de vente" },
    { id: "mentionsLegales", label: "Mentions legales" },
    { id: "politiqueConfidentialite", label: "Politique de confidentialite" },
    { id: "politiqueRemboursement", label: "Politique de remboursement" },
  ];

  const [activeLegal, setActiveLegal] = useState<keyof SiteContent>("conditionsDeVente");

  return (
    <div className="space-y-5">
      {/* Onglets */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-white p-2 shadow-sm">
        {tabs.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${tab === t.id ? "bg-primary text-white shadow" : "text-muted-foreground hover:bg-surface-tinted hover:text-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Page d'accueil ── */}
      {tab === "accueil" && (
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="font-bold">Textes principaux</h2>
            <div className="mt-4 space-y-4">
              <label className="block">
                <span className="mb-1 block text-sm font-semibold">Titre hero</span>
                <textarea value={content.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} rows={2}
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold">Sous-titre hero</span>
                <textarea value={content.heroSubtitle} onChange={(e) => set("heroSubtitle", e.target.value)} rows={2}
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold">Bio du createur</span>
                <textarea value={content.creatorBio} onChange={(e) => set("creatorBio", e.target.value)} rows={3}
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-none" />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-semibold">Garantie / politique de remboursement (affichee en page d'accueil)</span>
                <textarea value={content.refundGuarantee} onChange={(e) => set("refundGuarantee", e.target.value)} rows={2}
                  className="w-full rounded-xl border border-border px-3 py-2.5 text-sm outline-none focus:border-primary resize-none" />
              </label>
            </div>
          </Card>

          {/* Images */}
          <Card>
            <div className="border-b border-border p-5">
              <h2 className="font-bold">Images</h2>
              <p className="text-xs text-muted-foreground">Optimisees en WebP et enregistrees localement.</p>
            </div>
            {imgError && <p className="mx-5 mt-5 rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{imgError}</p>}
            <div className="grid gap-5 p-5 md:grid-cols-3">
              {([
                { key: "heroCouple" as MediaKey, title: "Photo principale", description: "Couple dans le haut de page" },
                { key: "creatorPortrait" as MediaKey, title: "Portrait du createur", description: "Section confiance" },
                { key: "budgetPreview" as MediaKey, title: "Apercu du tableau", description: "Tableau Excel / Google Sheets" },
              ]).map((item) => (
                <div key={item.key} className="rounded-2xl border border-border p-4">
                  <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-surface-tinted">
                    {images[item.key]
                      ? <img src={images[item.key]} alt={item.title} className="h-full w-full object-cover" />
                      : <div className="text-center"><Download className="mx-auto h-7 w-7 text-muted-foreground" /><p className="mt-2 text-xs font-semibold text-muted-foreground">Aucune image</p></div>}
                  </div>
                  <h3 className="mt-3 text-sm font-bold">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
                  <div className="mt-3 flex gap-2">
                    <label className="flex flex-1 cursor-pointer items-center justify-center rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-bold text-primary">
                      {uploading === item.key ? "Preparation..." : "Changer"}
                      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" onChange={(e) => replaceImage(item.key, e.target.files?.[0])} />
                    </label>
                    {images[item.key] && (
                      <button type="button" onClick={() => removeImage(item.key)} className="rounded-xl border border-border p-2 text-destructive" aria-label="Supprimer"><Trash2 className="h-4 w-4" /></button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex justify-end">
            <button type="button" onClick={handleSave} className="rounded-xl btn-brand px-6 py-2.5 text-sm font-bold">
              {saved ? "Enregistre !" : "Enregistrer les modifications"}
            </button>
          </div>
        </div>
      )}

      {/* ── Contact & reseaux ── */}
      {tab === "contact" && (
        <Card className="p-5">
          <h2 className="font-bold">Contact et reseaux sociaux</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Numero WhatsApp affiche (ex: +229 01 97 00 00 00)</span>
              <input value={content.whatsappDisplay} onChange={(e) => set("whatsappDisplay", e.target.value)}
                className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Numero WhatsApp (chiffres uniquement, ex: 2290197000000)</span>
              <input value={content.whatsappDigits} onChange={(e) => set("whatsappDigits", e.target.value.replace(/\D/g, ""))}
                className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Email de contact</span>
              <input type="email" value={content.contactEmail} onChange={(e) => set("contactEmail", e.target.value)}
                className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Lien TikTok</span>
              <input value={content.tiktokUrl} onChange={(e) => set("tiktokUrl", e.target.value)} placeholder="https://tiktok.com/@..."
                className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-semibold">Lien Instagram</span>
              <input value={content.instagramUrl} onChange={(e) => set("instagramUrl", e.target.value)} placeholder="https://instagram.com/..."
                className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" />
            </label>
          </div>
          <button type="button" onClick={handleSave} className="mt-6 rounded-xl btn-brand px-6 py-2.5 text-sm font-bold">
            {saved ? "Enregistre !" : "Enregistrer"}
          </button>
        </Card>
      )}

      {/* ── FAQ ── */}
      {tab === "faq" && (
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold">Questions frequentes</h2>
            <button type="button"
              onClick={() => setContentState((c) => ({ ...c, faqItems: [...c.faqItems, { id: makeId("faq"), question: "", answer: "" }] }))}
              className="inline-flex items-center gap-2 rounded-xl btn-brand px-3 py-2 text-sm">
              <Plus className="h-4 w-4" /> Ajouter
            </button>
          </div>
          <div className="space-y-4">
            {content.faqItems.map((item, idx) => (
              <div key={item.id} className="rounded-xl border border-border p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="mt-1 text-xs font-bold text-muted-foreground">Q{idx + 1}</span>
                  <div className="flex-1 space-y-2">
                    <input value={item.question} placeholder="Question..."
                      onChange={(e) => setContentState((c) => ({ ...c, faqItems: c.faqItems.map((f) => f.id === item.id ? { ...f, question: e.target.value } : f) }))}
                      className="h-10 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" />
                    <textarea value={item.answer} placeholder="Reponse..." rows={2}
                      onChange={(e) => setContentState((c) => ({ ...c, faqItems: c.faqItems.map((f) => f.id === item.id ? { ...f, answer: e.target.value } : f) }))}
                      className="w-full rounded-xl border border-border px-3 py-2 text-sm outline-none focus:border-primary resize-none" />
                  </div>
                  <button type="button"
                    onClick={() => setContentState((c) => ({ ...c, faqItems: c.faqItems.filter((f) => f.id !== item.id) }))}
                    className="mt-1 rounded-lg p-1.5 text-destructive hover:bg-destructive/5" aria-label="Supprimer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button type="button" onClick={handleSave} className="mt-6 rounded-xl btn-brand px-6 py-2.5 text-sm font-bold">
            {saved ? "Enregistre !" : "Enregistrer la FAQ"}
          </button>
        </Card>
      )}

      {/* ── Pages legales ── */}
      {tab === "legales" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {legalPages.map((p) => (
              <button key={p.id} type="button" onClick={() => setActiveLegal(p.id)}
                className={`rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${activeLegal === p.id ? "border-primary bg-primary/5 text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
                {p.label}
              </button>
            ))}
          </div>
          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="font-bold">{legalPages.find((p) => p.id === activeLegal)?.label}</h2>
                <p className="text-xs text-muted-foreground">Format : ## Titre de section puis le texte en dessous. Chaque section separee par une ligne vide.</p>
              </div>
              <a href={`/${activeLegal.replace(/([A-Z])/g, "-$1").toLowerCase().replace(/^-/, "")}`} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-border px-3 py-2 text-xs font-bold hover:border-primary hover:text-primary">
                <ExternalLink className="h-3.5 w-3.5" /> Voir
              </a>
            </div>
            <textarea
              value={content[activeLegal] as string}
              onChange={(e) => set(activeLegal, e.target.value)}
              rows={18}
              className="w-full rounded-xl border border-border bg-surface-tinted/30 px-4 py-3 font-mono text-sm outline-none focus:border-primary resize-y"
              spellCheck={false}
            />
            <div className="mt-3 flex justify-end">
              <button type="button" onClick={handleSave} className="rounded-xl btn-brand px-6 py-2.5 text-sm font-bold">
                {saved ? "Enregistre !" : "Enregistrer"}
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

// ─── Parametres ───────────────────────────────────────────────────────────────

function SettingsSection({ store, setStore }: { store: AdminStoreData; setStore: (s: AdminStoreData) => void }) {
  const [carouselEnabled, setCarouselEnabled] = useState(() => getMobileKitCarouselSettings().enabled);
  const [carouselDelay, setCarouselDelay] = useState(() => getMobileKitCarouselSettings().delaySeconds);
  const [saved, setSaved] = useState(false);
  const [infoSaved, setInfoSaved] = useState(false);
  const [siteName, setSiteName] = useState(store.settings.siteName);
  const [contactEmail, setContactEmail] = useState(store.settings.contactEmail);
  const [whatsappDigits, setWhatsappDigits] = useState(store.settings.whatsappDigits);
  const [chariowEssentiel, setChariowEssentiel] = useState(store.settings.chariowLinks.essentiel ?? "");
  const [chariowComplet, setChariowComplet] = useState(store.settings.chariowLinks.complet ?? "");
  const [chariowDiaspora, setChariowDiaspora] = useState(store.settings.chariowLinks.diaspora ?? "");

  function saveGeneralInfo() {
    const next: AdminStoreData = {
      ...store,
      settings: {
        siteName: siteName.trim() || "Nupsia",
        contactEmail: contactEmail.trim(),
        whatsappDigits: whatsappDigits.replace(/\D/g, ""),
        chariowLinks: { essentiel: chariowEssentiel.trim(), complet: chariowComplet.trim(), diaspora: chariowDiaspora.trim() },
      },
    };
    saveAdminStore(next); setStore(next);
    setInfoSaved(true); window.setTimeout(() => setInfoSaved(false), 1800);
  }

  function saveCarouselSettings() {
    saveMobileKitCarouselSettings({ enabled: carouselEnabled, delaySeconds: carouselDelay });
    setSaved(true); window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card className="p-5">
        <h2 className="text-lg font-bold">Informations generales</h2>
        <div className="mt-5 space-y-4">
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Nom du site</span>
            <input value={siteName} onChange={(e) => setSiteName(e.target.value)} className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Adresse e-mail de contact</span>
            <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="contact@nupsia.com" className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Numero WhatsApp (ex: 2290197000000)</span>
            <input value={whatsappDigits} onChange={(e) => setWhatsappDigits(e.target.value)} className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" /></label>
        </div>
        <button type="button" onClick={saveGeneralInfo} className="mt-5 rounded-xl btn-brand px-5 py-2.5 text-sm">
          {infoSaved ? "Enregistre !" : "Enregistrer"}
        </button>
      </Card>

      <Card className="p-5">
        <h2 className="text-lg font-bold">Liens de paiement Chariow</h2>
        <p className="mt-1 text-sm text-muted-foreground">Ces liens s'affichent sur les boutons "Acheter" du site.</p>
        <div className="mt-5 space-y-4">
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Kit Essentiel</span>
            <input value={chariowEssentiel} onChange={(e) => setChariowEssentiel(e.target.value)} placeholder="https://chariow.com/..." className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Kit Complet</span>
            <input value={chariowComplet} onChange={(e) => setChariowComplet(e.target.value)} placeholder="https://chariow.com/..." className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-semibold">Kit Diaspora</span>
            <input value={chariowDiaspora} onChange={(e) => setChariowDiaspora(e.target.value)} placeholder="https://chariow.com/..." className="h-11 w-full rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" /></label>
        </div>
        <button type="button" onClick={saveGeneralInfo} className="mt-5 rounded-xl btn-brand px-5 py-2.5 text-sm">
          {infoSaved ? "Enregistre !" : "Mettre a jour les liens"}
        </button>
      </Card>

      <Card className="p-5 xl:col-span-2">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold">Carrousel des kits sur telephone</h2>
            <p className="mt-1 text-sm text-muted-foreground">Les kits defilent automatiquement en 3D sur mobile.</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-3 self-start sm:self-auto">
            <input type="checkbox" checked={carouselEnabled} onChange={(e) => setCarouselEnabled(e.target.checked)} className="h-5 w-5 accent-primary" />
            <span className="text-sm font-bold">Defilement automatique</span>
          </label>
        </div>
        <div className="mt-5 flex flex-col gap-4 sm:max-w-md">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Delai entre chaque kit</span>
            <div className="flex items-center gap-3">
              <input type="number" min={1} max={30} value={carouselDelay}
                onChange={(e) => setCarouselDelay(Math.min(30, Math.max(1, Number(e.target.value) || 1)))}
                className="h-11 w-28 rounded-xl border border-border px-3 text-sm outline-none focus:border-primary" />
              <span className="text-sm font-medium text-muted-foreground">secondes</span>
            </div>
          </label>
          <button type="button" onClick={saveCarouselSettings} className="w-fit rounded-xl btn-brand px-5 py-2.5 text-sm">
            {saved ? "Reglages enregistres !" : "Enregistrer le carrousel"}
          </button>
        </div>
      </Card>
    </div>
  );
}
