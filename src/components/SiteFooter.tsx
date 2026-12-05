import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { useSyncExternalStore } from "react";
import { SITE_CONFIG, isExternalReadyUrl } from "@/lib/site-config";
import { getContent, subscribeContent } from "@/lib/content-store";
import { Logo } from "@/components/Logo";

const LEGAL_LINKS = [
  { to: "/mentions-legales" as const, label: "Mentions légales" },
  { to: "/conditions-de-vente" as const, label: "Conditions de vente" },
  { to: "/politique-de-confidentialite" as const, label: "Politique de confidentialité" },
  { to: "/politique-de-remboursement" as const, label: "Politique de remboursement" },
];

export function SiteFooter() {
  const content = useSyncExternalStore(subscribeContent, getContent, getContent);
  
  const whatsappDisplay = content.whatsappDisplay || SITE_CONFIG.whatsappDisplay;
  const whatsappDigits = content.whatsappDigits || "";
  const whatsappHref = whatsappDigits 
    ? `https://wa.me/${whatsappDigits.replace(/\D/g, "")}`
    : `https://wa.me/${SITE_CONFIG.whatsappDigits.replace(/\D/g, "")}`;
  
  const contactEmail = content.contactEmail || SITE_CONFIG.contactEmail;
  const tiktokUrl = content.tiktokUrl || SITE_CONFIG.social.tiktokUrl;
  const instagramUrl = content.instagramUrl || SITE_CONFIG.social.instagramUrl;
  
  const tiktokReady = isExternalReadyUrl(tiktokUrl);
  const instagramReady = isExternalReadyUrl(instagramUrl);

  return (
    <footer className="bg-ink text-ink-foreground pb-24 pt-14 md:pb-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 border-b border-ink-foreground/15 pb-10 md:grid-cols-3">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <Logo width={150} height={50} />
            </div>
            <p className="mt-4 text-base text-ink-foreground/75">
              Kits digitaux d'organisation de mariage pour futurs mariés au Bénin, en Afrique
              francophone et dans la diaspora.
            </p>
          </div>

          <div>
            <p className="font-display text-lg font-semibold">Contact & réseaux</p>
            <ul className="mt-4 space-y-3 text-base">
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-ink-foreground underline-offset-4 hover:underline"
                >
                  <MessageCircle className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span>WhatsApp : {whatsappDisplay}</span>
                </a>
              </li>
              {contactEmail && (
                <li>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="text-ink-foreground underline-offset-4 hover:underline"
                  >
                    Email : {contactEmail}
                  </a>
                </li>
              )}
              <li>
                {tiktokReady ? (
                  <a
                    href={tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink-foreground underline-offset-4 hover:underline"
                  >
                    TikTok
                  </a>
                ) : (
                  <span className="text-ink-foreground/85">
                    TikTok : {SITE_CONFIG.social.tiktokLabel}
                  </span>
                )}
              </li>
              <li>
                {instagramReady ? (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-ink-foreground underline-offset-4 hover:underline"
                  >
                    Instagram
                  </a>
                ) : (
                  <span className="text-ink-foreground/85">
                    Instagram : {SITE_CONFIG.social.instagramLabel}
                  </span>
                )}
              </li>
            </ul>
          </div>

          <div>
            <p className="font-display text-lg font-semibold">Informations légales</p>
            <ul className="mt-4 space-y-2.5 text-base">
              {LEGAL_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-ink-foreground/90 underline-offset-4 hover:text-ink-foreground hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-8 text-center text-base text-ink-foreground/80 sm:text-left">
          © {SITE_CONFIG.year} {SITE_CONFIG.siteName}. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}