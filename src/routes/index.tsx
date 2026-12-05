import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Calculator,
  CalendarCheck2,
  CheckCircle2,
  Compass,
  FileEdit,
  FileSpreadsheet,
  MessageCircle,
  Palette,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { getContent, subscribeContent, type SiteContent } from "@/lib/content-store";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ImagePlaceholder } from "@/components/ImagePlaceholder";
import { PricingSection } from "@/components/PricingSection";
import { FaqSection } from "@/components/FaqSection";
import { MotionReveal } from "@/components/MotionReveal";
import { SITE_CONFIG, getWhatsAppHref } from "@/lib/site-config";
import { loadMedia, type MediaKey } from "@/lib/media-api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nupsia — Organise ton mariage en maîtrisant ton budget" },
      {
        name: "description",
        content:
          "Kits numériques prêts à l'emploi (tableau de budget Excel, ebook, modèles Canva, planning) pour organiser ton mariage au Bénin, en Afrique francophone ou depuis la diaspora.",
      },
      { property: "og:title", content: "Nupsia — Kits digitaux d'organisation de mariage" },
      {
        property: "og:description",
        content:
          "Des kits prêts à l'emploi pour savoir combien dépenser, à qui payer et quand. Même avec un petit budget, même à distance.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: HomePage,
});

const PROBLEMS = [
  {
    icon: Calculator,
    title: "Budget flou",
    text: "Tu ne sais pas combien ton mariage va vraiment coûter.",
  },
  {
    icon: ShieldAlert,
    title: "Peur de trop payer",
    text: "Tu as peur de payer trop cher les prestataires.",
  },
  {
    icon: Compass,
    title: "Pas de feuille de route",
    text: "Tu es perdu(e) et tu ne sais pas par où commencer.",
  },
];

const KIT_CONTENTS = [
  {
    icon: FileSpreadsheet,
    title: "Tableau de budget (Excel / Google Sheets)",
    description:
      "Calcule les dépenses prévues, les paiements déjà faits et le reste à payer. Catégories : salle, décoration, traiteur, tenues, photo, musique, etc.",
  },
  {
    icon: BookOpen,
    title: "Ebook « Petit budget, grand mariage »",
    description: `Comment répartir ton budget, repérer les dépenses prioritaires, éviter les achats inutiles. Exemples de budgets ${SITE_CONFIG.placeholders.ebookBudgetExamples}.`,
  },
  {
    icon: Palette,
    title: "Pack de modèles Canva",
    description:
      "Invitations, menus, programmes de cérémonie, cartes de remerciement. Tu changes les noms, les dates et les couleurs. (Un compte Canva gratuit suffit.)",
  },
  {
    icon: CalendarCheck2,
    title: "Planning mois par mois",
    description: "De 12 mois avant jusqu'au jour J, avec les tâches de chaque période.",
  },
];

const TRUST_POINTS = [
  {
    icon: FileEdit,
    title: "Fichiers modifiables",
    description: "Tu adaptes chaque tableau, modèle et planning à ton mariage, à ton rythme.",
  },
  {
    icon: ShieldCheck,
    title: "Paiement sécurisé par Chariow",
    description: "Règlement via Mobile Money ou carte bancaire sur une plateforme dédiée.",
  },
  {
    icon: MessageCircle,
    title: "Support WhatsApp",
    description: "Une question avant ou après ton achat ? Tu peux m'écrire directement sur WhatsApp.",
  },
];

function HomePage() {
  const [media, setMedia] = useState<Record<MediaKey, string>>({
    heroCouple: "",
    creatorPortrait: "",
    budgetPreview: "",
  });
  const [content, setContent] = useState<SiteContent>(() => getContent());

  useEffect(() => subscribeContent(() => setContent(getContent())), []);

  const whatsappHref = content.whatsappDigits
    ? `https://wa.me/${content.whatsappDigits}?text=${encodeURIComponent(SITE_CONFIG.whatsappMessage)}`
    : getWhatsAppHref();

  useEffect(() => {
    trackEvent("page_view");

    // Charger les médias depuis le serveur
    loadMedia().then((mediaData) => {
      setMedia({
        heroCouple: mediaData.heroCouple || "",
        creatorPortrait: mediaData.creatorPortrait || "",
        budgetPreview: mediaData.budgetPreview || "",
      });
    });

    // Écouter les changements de médias
    const refreshMedia = () => {
      loadMedia().then((mediaData) => {
        setMedia({
          heroCouple: mediaData.heroCouple || "",
          creatorPortrait: mediaData.creatorPortrait || "",
          budgetPreview: mediaData.budgetPreview || "",
        });
      });
    };

    window.addEventListener("nupsia-media-changed", refreshMedia);
    return () => window.removeEventListener("nupsia-media-changed", refreshMedia);
  }, []);

  const heroImage = media.heroCouple;
  const creatorImage = media.creatorPortrait;
  const budgetImage = media.budgetPreview;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main>
        {/* Hero SaaS */}
        <section className="bg-hero-mesh overflow-hidden py-14 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7"
            >
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-surface px-4 py-1.5 text-sm font-semibold text-foreground shadow-soft">
                <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Pour les futurs mariés · Bénin, Afrique francophone &amp; diaspora</span>
              </p>

              <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] text-foreground sm:text-5xl lg:text-6xl">
                {content.heroTitle.split("gardant le controle").length > 1 ? (
                  <>
                    {content.heroTitle.split("gardant le controle")[0]}
                    <span className="text-brand-gradient">gardant le controle</span>
                    {content.heroTitle.split("gardant le controle")[1]}
                  </>
                ) : content.heroTitle}
              </h1>

              <p className="mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">
                {content.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <a
                  href="#kits"
                  className="btn-brand inline-flex items-center justify-center gap-2 px-8 py-4 text-base"
                >
                  <span>Voir les kits</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="#contenu"
                  className="btn-outline-saas inline-flex items-center justify-center px-7 py-4 text-base"
                >
                  Voir ce qu'il y a dedans
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-muted-foreground sm:text-base">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald" aria-hidden="true" />
                  Accès immédiat par email
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald" aria-hidden="true" />
                  Mobile Money ou carte
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald" aria-hidden="true" />
                  Téléphone et ordinateur
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative lg:col-span-5"
            >
              <div className="mx-auto max-w-sm rounded-3xl border border-border bg-surface p-3 shadow-featured sm:max-w-md lg:max-w-none">
                <ImagePlaceholder
                  src={heroImage || SITE_CONFIG.images.heroCouple.src}
                  placeholder={SITE_CONFIG.images.heroCouple.placeholder}
                  alt={SITE_CONFIG.images.heroCouple.alt}
                  aspectClass="aspect-[4/5]"
                  priority
                />
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl bg-surface-tinted px-3.5 py-2.5">
                    <p className="text-xs font-bold uppercase tracking-wide text-primary">
                      Excel &amp; Sheets
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-foreground">
                      Budget auto-calculé
                    </p>
                  </div>
                  <div className="rounded-2xl bg-emerald-soft px-3.5 py-2.5">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald">
                      Prêt à modifier
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-foreground">
                      Canva + Planning 12 mois
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Problème */}
        <section aria-labelledby="probleme-title" className="bg-surface py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <MotionReveal className="mx-auto max-w-2xl text-center">
              <h2 id="probleme-title" className="text-3xl font-extrabold text-foreground sm:text-4xl">
                Tu te reconnais dans ça ?
              </h2>
            </MotionReveal>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {PROBLEMS.map(({ icon: Icon, title, text }, idx) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  whileHover={{ y: -4 }}
                  className="rounded-3xl border border-border bg-background p-7 shadow-soft transition-colors hover:border-primary/40"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-foreground">{title}</h3>
                  <p className="mt-2 text-base text-muted-foreground">{text}</p>
                </motion.div>
              ))}
            </div>

            <MotionReveal
              delay={0.15}
              className="mx-auto mt-10 max-w-3xl rounded-2xl border border-primary/25 bg-surface-tinted px-6 py-5 text-center"
            >
              <p className="font-display text-xl font-bold text-foreground sm:text-2xl">
                Si tu as répondu oui à l'une de ces phrases, ces kits sont faits pour toi.
              </p>
            </MotionReveal>
          </div>
        </section>

        {/* Contenu des kits — Bento Grid SaaS */}
        <section
          id="contenu"
          aria-labelledby="contenu-title"
          className="scroll-mt-20 bg-background py-20 sm:py-28"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <MotionReveal className="mx-auto max-w-2xl text-center">
              <h2 id="contenu-title" className="text-3xl font-extrabold text-foreground sm:text-5xl">
                Tout ce qu'il te faut pour{" "}
                <span className="text-brand-gradient">organiser sans stress.</span>
              </h2>
            </MotionReveal>

            <div className="mt-14 grid items-center gap-8 lg:grid-cols-12">
              <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
                {KIT_CONTENTS.map(({ icon: Icon, title, description }, idx) => (
                  <motion.div
                    key={title}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: idx * 0.06 }}
                    whileHover={{ y: -4 }}
                    className="rounded-3xl border border-border bg-surface p-6 shadow-soft transition-colors hover:border-primary/40"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <CheckCircle2 className="h-5 w-5 text-emerald" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-foreground">{title}</h3>
                    <p className="mt-2 text-base text-muted-foreground">{description}</p>
                  </motion.div>
                ))}
              </div>

              <MotionReveal delay={0.12} className="lg:col-span-5">
                <div className="mx-auto max-w-md overflow-hidden rounded-3xl border border-border bg-surface shadow-featured lg:max-w-none">
                  <div className="flex items-center gap-2 border-b border-border bg-background px-4 py-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber" aria-hidden="true" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald" aria-hidden="true" />
                    <span className="ml-2 text-xs font-semibold text-muted-foreground">
                      Nupsia — Tableau de budget mariage.xlsx
                    </span>
                  </div>
                  <div className="p-4">
                    <ImagePlaceholder
                      src={budgetImage || SITE_CONFIG.images.budgetPreview.src}
                      placeholder={SITE_CONFIG.images.budgetPreview.placeholder}
                      alt={SITE_CONFIG.images.budgetPreview.alt}
                      aspectClass="aspect-[4/3]"
                    />
                  </div>
                </div>
              </MotionReveal>
            </div>
          </div>
        </section>

        {/* Les kits et les prix */}
        <PricingSection />

        {/* Pourquoi Nupsia + Confiance */}
        <section
          id="confiance"
          aria-labelledby="confiance-title"
          className="scroll-mt-20 bg-surface-tinted py-20 sm:py-28"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <MotionReveal className="grid items-center gap-8 rounded-3xl border border-border bg-surface p-7 shadow-soft sm:p-10 md:grid-cols-12">
              <div className="md:col-span-8">
                <h2
                  id="confiance-title"
                  className="text-3xl font-extrabold text-foreground sm:text-4xl"
                >
                  Pourquoi s'endetter pour un mariage n'est pas une fatalité
                </h2>
                <p className="mt-4 text-base text-muted-foreground sm:text-lg">
                  Beaucoup de couples se retrouvent sous pression ou s'endettent non pas parce
                  qu'ils voient trop grand, mais parce qu'ils avancent sans budget clair ni planning
                  précis. Avec une vue d'ensemble simple dès le début, tu décides où va chaque franc
                  et tu évites les mauvaises surprises.
                </p>
                <div className="mt-5 rounded-2xl border border-dashed border-primary/50 bg-background p-4 text-base text-foreground">
                  {content.creatorBio}
                </div>
              </div>

              <div className="mx-auto w-full max-w-xs md:col-span-4 md:max-w-none">
                <ImagePlaceholder
                  src={creatorImage || SITE_CONFIG.images.creatorPortrait.src}
                  placeholder={SITE_CONFIG.images.creatorPortrait.placeholder}
                  alt={SITE_CONFIG.images.creatorPortrait.alt}
                  aspectClass="aspect-square"
                />
              </div>
            </MotionReveal>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {TRUST_POINTS.map(({ icon: Icon, title, description }, idx) => (
                <MotionReveal key={title} delay={idx * 0.08}>
                  <div className="h-full rounded-3xl border border-border bg-surface p-7 shadow-soft">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-soft text-emerald">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-foreground">{title}</h3>
                    <p className="mt-2 text-base text-muted-foreground">{description}</p>
                  </div>
                </MotionReveal>
              ))}
            </div>

            <MotionReveal delay={0.12} className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="flex items-center justify-center rounded-3xl border border-dashed border-primary/50 bg-surface p-7 text-center text-base text-foreground shadow-soft">
                {content.refundGuarantee}
              </div>

              <div className="rounded-3xl border border-border bg-surface p-7 text-center shadow-soft">
                <span className="inline-block rounded-full bg-emerald-soft px-3.5 py-1 text-sm font-bold text-emerald">
                  Bientôt
                </span>
                <h3 className="mt-3 text-2xl font-bold text-foreground">
                  Avis de nos premiers clients
                </h3>
                <p className="mt-2 text-base text-muted-foreground">
                  {SITE_CONFIG.siteName} vient d'ouvrir. Les vrais retours de nos premiers couples
                  (prénom, ville et photo avec leur accord) apparaîtront ici dès qu'ils nous les
                  partageront.
                </p>
              </div>
            </MotionReveal>
          </div>
        </section>

        {/* FAQ */}
        <FaqSection />

        {/* Appel à l'action final */}
        <section aria-labelledby="cta-final-title" className="bg-cta-dark py-20 text-ink-foreground sm:py-28">
          <MotionReveal className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <h2 id="cta-final-title" className="text-3xl font-extrabold sm:text-5xl">
              Ton mariage peut être beau sans te mettre en difficulté.
            </h2>
            <p className="mt-4 text-base text-ink-foreground/80 sm:text-lg">
              Commence aujourd'hui avec un budget clair.
            </p>
            <div className="mt-9">
              <a
                href="#kits"
                className="btn-brand inline-flex items-center justify-center gap-2 px-10 py-4 text-lg"
              >
                <span>Voir les kits</span>
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
            </div>
          </MotionReveal>
        </section>
      </main>

      <SiteFooter />

      {/* Bouton flottant WhatsApp */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Poser une question sur WhatsApp"
        onClick={() => trackEvent("whatsapp_click")}
        className="fixed right-4 bottom-20 z-40 inline-flex items-center gap-2.5 rounded-full bg-emerald px-4 py-3 text-base font-bold text-ink-foreground shadow-featured transition-transform hover:-translate-y-0.5 md:right-6 md:bottom-6"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">Une question ? WhatsApp</span>
        <span className="sm:hidden">WhatsApp</span>
      </a>

      {/* Barre collante en bas sur mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur md:hidden">
        <a
          href="#kits"
          className="btn-brand flex w-full items-center justify-center gap-2 py-3 text-base"
        >
          <span>Voir les kits</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
