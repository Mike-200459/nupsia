import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { getContent, subscribeContent, parseSections, type SiteContent } from "@/lib/content-store";

export const Route = createFileRoute("/conditions-de-vente")({
  head: () => ({
    meta: [
      { title: "Conditions de vente - Nupsia" },
      { name: "description", content: "Conditions generales de vente des kits digitaux Nupsia vendus via Chariow." },
      { property: "og:title", content: "Conditions de vente - Nupsia" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/conditions-de-vente" },
    ],
    links: [{ rel: "canonical", href: "/conditions-de-vente" }],
  }),
  component: ConditionsDeVentePage,
});

function ConditionsDeVentePage() {
  const [content, setContent] = useState<SiteContent>(() => getContent());
  useEffect(() => subscribeContent(() => setContent(getContent())), []);
  const sections = parseSections(content.conditionsDeVente);
  return (
    <LegalPageLayout title="Conditions de vente">
      {sections.map((s) => (
        <div key={s.title}>
          <h2>{s.title}</h2>
          {s.body.split("\n").filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
        </div>
      ))}
    </LegalPageLayout>
  );
}
