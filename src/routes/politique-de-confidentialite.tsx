import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { getContent, subscribeContent, parseSections, type SiteContent } from "@/lib/content-store";

export const Route = createFileRoute("/politique-de-confidentialite")({
  head: () => ({
    meta: [
      { title: "Politique de confidentialite - Nupsia" },
      { name: "description", content: "Comment Nupsia traite tes informations personnelles." },
      { property: "og:title", content: "Politique de confidentialite - Nupsia" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/politique-de-confidentialite" },
    ],
    links: [{ rel: "canonical", href: "/politique-de-confidentialite" }],
  }),
  component: PolitiqueConfidentialitePage,
});

function PolitiqueConfidentialitePage() {
  const [content, setContent] = useState<SiteContent>(() => getContent());
  useEffect(() => subscribeContent(() => setContent(getContent())), []);
  const sections = parseSections(content.politiqueConfidentialite);
  return (
    <LegalPageLayout title="Politique de confidentialite">
      {sections.map((s) => (
        <div key={s.title}>
          <h2>{s.title}</h2>
          {s.body.split("\n").filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
        </div>
      ))}
    </LegalPageLayout>
  );
}
