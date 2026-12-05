import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ExternalLink, Lock, Mail, Smartphone, Sparkles } from "lucide-react";
import { motion, useMotionValue, useTransform, animate, MotionValue } from "motion/react";
import {
  getMobileKitCarouselSettings,
  KITS,
  isExternalReadyUrl,
  MOBILE_KIT_CAROUSEL_STORAGE_KEY,
  type KitItem,
} from "@/lib/site-config";
import { getAdminStore, subscribeAdminStore } from "@/lib/admin-store";
import { trackEvent } from "@/lib/analytics";
import { MotionReveal } from "@/components/MotionReveal";

// ─── Kit Card content ─────────────────────────────────────────────────────────

function KitCard({ kit }: { kit: KitItem }) {
  const [showPlaceholderHint, setShowPlaceholderHint] = useState(false);
  const linkReady = isExternalReadyUrl(kit.chariowUrl);
  const isFeatured = Boolean(kit.featured);

  const buttonClass =
    kit.id === "essentiel"
      ? "btn-outline-saas"
      : kit.id === "complet"
        ? "btn-brand"
        : "btn-amber";

  return (
    <article
      className={`relative flex h-full flex-col rounded-3xl p-7 sm:p-8 ${
        isFeatured
          ? "bg-cta-dark text-ink-foreground shadow-featured ring-2 ring-primary"
          : "border border-border bg-surface text-foreground shadow-soft"
      }`}
    >
      {kit.badge && (
        <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-amber px-3.5 py-1 text-sm font-bold text-amber-foreground">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {kit.badge}
        </span>
      )}

      <h3 className="font-display text-2xl font-extrabold">{kit.name}</h3>
      <p className={`mt-2 text-base ${isFeatured ? "text-ink-foreground/80" : "text-muted-foreground"}`}>
        {kit.tagline}
      </p>

      <div className={`mt-6 border-b pb-6 ${isFeatured ? "border-ink-foreground/15" : "border-border"}`}>
        <p className="font-display text-4xl font-extrabold tracking-tight">{kit.priceFcfa}</p>
        <p className={`mt-1 text-base font-medium ${isFeatured ? "text-amber" : "text-muted-foreground"}`}>
          ({kit.priceEur}) &middot; Paiement unique
        </p>
      </div>

      <ul className="mt-6 flex-1 space-y-3.5 text-base">
        {kit.features.map((feature) => (
          <li key={feature} className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                isFeatured ? "bg-primary/25 text-amber" : "bg-emerald-soft text-emerald"
              }`}
              aria-hidden="true"
            >
              <Check className="h-3.5 w-3.5 stroke-[2.75]" />
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        {linkReady ? (
          <a
            href={kit.chariowUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("kit_click", kit.id)}
            className={`inline-flex w-full items-center justify-center gap-2 px-6 py-3.5 text-base ${buttonClass}`}
          >
            <span>{kit.buttonLabel}</span>
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setShowPlaceholderHint(true)}
              className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 px-6 py-3.5 text-base ${buttonClass}`}
            >
              <span>{kit.buttonLabel}</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
            {showPlaceholderHint && (
              <p
                role="status"
                className={`mt-3 rounded-xl px-3.5 py-2.5 text-sm ${
                  isFeatured
                    ? "bg-ink-foreground/10 text-ink-foreground"
                    : "border border-border bg-background text-foreground"
                }`}
              >
                Lien Chariow a renseigner dans <code>src/lib/site-config.ts</code>
              </p>
            )}
          </>
        )}
      </div>
    </article>
  );
}

// ─── Single animated card slot in the 3D carousel ───────────────────────────

function CarouselCard({
  kit,
  index,
  xMotion,
  cardWidth,
  gap,
  containerWidth,
  onTap,
}: {
  kit: KitItem;
  index: number;
  xMotion: MotionValue<number>;
  cardWidth: number;
  gap: number;
  containerWidth: number;
  onTap: () => void;
}) {
  const step = cardWidth + gap;

  // Distance of this card's center from the viewport center, in px
  const cardX = useTransform(xMotion, (xVal) => {
    const cardCenter = index * step + cardWidth / 2;
    const viewCenter = -xVal + containerWidth / 2;
    return cardCenter - viewCenter;
  });

  // iOS-style: strong rotateY perspective tilt
  const rotateY = useTransform(cardX, [-step, 0, step], [42, 0, -42]);

  // Cards shrink as they move away from center
  const scale = useTransform(cardX, [-step * 1.5, 0, step * 1.5], [0.78, 1, 0.78]);

  // Cards fade as they move away
  const opacity = useTransform(cardX, [-step * 1.3, 0, step * 1.3], [0.45, 1, 0.45]);

  // Center card pops forward in Z
  const translateZ = useTransform(cardX, [-step, 0, step], [-80, 50, -80]);

  return (
    <motion.div
      onClick={onTap}
      style={{
        width: cardWidth,
        flexShrink: 0,
        marginLeft: index === 0 ? 0 : gap,
        rotateY,
        scale,
        opacity,
        z: translateZ,
        transformStyle: "preserve-3d",
      }}
    >
      <KitCard kit={kit} />
    </motion.div>
  );
}

// ─── iOS 3D Carousel (mobile only) ───────────────────────────────────────────

const CARD_WIDTH_RATIO = 0.74; // card = 74% of container width
const GAP_PX = 16;

function MobileCarousel({ kits }: { kits: KitItem[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [settings, setSettings] = useState(getMobileKitCarouselSettings);
  const x = useMotionValue(0);
  const totalCards = kits.length;

  const cardWidth = containerWidth * CARD_WIDTH_RATIO;
  const step = cardWidth + GAP_PX;
  const centerOffset = (containerWidth - cardWidth) / 2;

  // Measure container
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new ResizeObserver(([entry]) => {
      setContainerWidth(entry?.contentRect.width ?? 0);
    });
    obs.observe(el);
    setContainerWidth(el.clientWidth);
    return () => obs.disconnect();
  }, []);

  const goTo = useCallback(
    (index: number, animated = true) => {
      const clamped = Math.max(0, Math.min(totalCards - 1, index));
      setActiveIndex(clamped);
      const target = -(clamped * step) + centerOffset;
      if (animated) {
        void animate(x, target, {
          type: "spring",
          stiffness: 320,
          damping: 34,
          mass: 0.85,
        });
      } else {
        x.set(target);
      }
    },
    [centerOffset, step, totalCards, x],
  );

  // Snap to position once dimensions are ready
  useEffect(() => {
    if (containerWidth > 0) goTo(activeIndex, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerWidth]);

  // Auto-advance
  useEffect(() => {
    if (!settings.enabled || paused || containerWidth === 0) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % totalCards;
        goTo(next);
        return next;
      });
    }, settings.delaySeconds * 1000);
    return () => clearInterval(id);
  }, [settings, paused, goTo, totalCards, containerWidth]);

  // Settings sync
  useEffect(() => {
    const handleCustom = (e: Event) => {
      const ce = e as CustomEvent<ReturnType<typeof getMobileKitCarouselSettings>>;
      setSettings(ce.detail ?? getMobileKitCarouselSettings());
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === MOBILE_KIT_CAROUSEL_STORAGE_KEY) setSettings(getMobileKitCarouselSettings());
    };
    window.addEventListener("nupsia-kit-carousel-settings", handleCustom);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("nupsia-kit-carousel-settings", handleCustom);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  function onDragStart() {
    setPaused(true);
  }

  function onDragEnd(
    _: unknown,
    info: { velocity: { x: number }; offset: { x: number } },
  ) {
    setPaused(false);
    const { velocity, offset } = info;
    let next = activeIndex;

    if (Math.abs(velocity.x) > 300) {
      next = velocity.x < 0 ? activeIndex + 1 : activeIndex - 1;
    } else if (Math.abs(offset.x) > cardWidth * 0.28) {
      next = offset.x < 0 ? activeIndex + 1 : activeIndex - 1;
    }

    goTo(Math.max(0, Math.min(totalCards - 1, next)));
  }

  return (
    <div ref={containerRef} className="mt-14 overflow-hidden py-10 md:hidden">
      {/* perspective wrapper — this is what creates the 3D depth */}
      <div style={{ perspective: "1100px", perspectiveOrigin: "50% 45%" }}>
        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.1}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd as never}
          style={{ x, touchAction: "pan-y", display: "flex", alignItems: "center" }}
          className="cursor-grab active:cursor-grabbing"
        >
          {kits.map((kit, index) => (
            <CarouselCard
              key={kit.id}
              kit={kit}
              index={index}
              xMotion={x}
              cardWidth={cardWidth}
              gap={GAP_PX}
              containerWidth={containerWidth}
              onTap={() => goTo(index)}
            />
          ))}
        </motion.div>
      </div>

      {/* Dot indicators */}
      <div className="mt-5 flex items-center justify-center gap-2" aria-label="Navigation des kits">
        {kits.map((kit, index) => (
          <button
            key={kit.id}
            type="button"
            onClick={() => goTo(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              activeIndex === index ? "w-6 bg-primary" : "w-2 bg-border"
            }`}
            aria-label={`Afficher ${kit.name}`}
            aria-current={activeIndex === index ? "true" : undefined}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Main exported section ────────────────────────────────────────────────────

export function PricingSection() {
  // Merge admin-store Chariow links into KITS (overrides site-config.ts defaults)
  const [kits, setKits] = useState<KitItem[]>(() => {
    const store = getAdminStore();
    return KITS.map((kit) => ({
      ...kit,
      chariowUrl: store.settings.chariowLinks[kit.id] || kit.chariowUrl,
    }));
  });

  useEffect(() => {
    return subscribeAdminStore((store) => {
      setKits(KITS.map((kit) => ({
        ...kit,
        chariowUrl: store.settings.chariowLinks[kit.id] || kit.chariowUrl,
      })));
    });
  }, []);
  return (
    <section id="kits" aria-labelledby="kits-title" className="scroll-mt-20 bg-surface py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <MotionReveal className="mx-auto max-w-2xl text-center">
          <h2 id="kits-title" className="text-3xl font-extrabold text-foreground sm:text-5xl">
            Choisis ton kit et{" "}
            <span className="text-brand-gradient">commence aujourd'hui.</span>
          </h2>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            Paiement securise sur Chariow par Mobile Money (MTN, Moov, Wave, Orange Money) ou
            carte bancaire.
          </p>
        </MotionReveal>

        {/* Mobile: 3D iOS-style carousel */}
        <MobileCarousel kits={kits} />

        {/* Desktop: static 3-col grid */}
        <div className="mt-16 hidden md:grid md:grid-cols-3 md:items-stretch md:gap-8">
          {kits.map((kit, index) => (
            <motion.div
              key={kit.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.48, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6 }}
              className={kit.featured ? "md:-my-4" : ""}
            >
              <KitCard kit={kit} />
            </motion.div>
          ))}
        </div>

        {/* Trust badges */}
        <MotionReveal
          delay={0.15}
          className="mt-12 flex flex-wrap items-center justify-center gap-4 text-center text-base font-medium text-foreground"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2">
            <Lock className="h-4 w-4 text-emerald" aria-hidden="true" />
            Paiement securise via Chariow
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2">
            <Mail className="h-4 w-4 text-emerald" aria-hidden="true" />
            Acces immediat par email
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2">
            <Smartphone className="h-4 w-4 text-emerald" aria-hidden="true" />
            Compatible telephone
          </span>
        </MotionReveal>
      </div>
    </section>
  );
}
