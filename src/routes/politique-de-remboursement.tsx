import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { getContent, subscribeContent, parseSections, type SiteContent } from "@/lib/content-store";

export const Route = createFileRoute("/politique-de-remboursement")({
  head: () => ({
    meta: [
      { title: "Politique de remboursement - Nupsia" },
      { name: "description", content: "Conditions de remboursement applicables aux kits digitaux Nupsia." },
      { property: "og:title", content: "Politique de remboursement - Nupsia" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/politique-de-remboursement" },
    ],
    links: [{ rel: "canonical", href: "/politique-de-remboursement" }],
  }),
  component: PolitiqueRemboursementPage,
});

function PolitiqueRemboursementPage() {
  const [content, setContent] = useState<SiteContent>(() => getContent());
  useEffect(() => subscribeContent(() => setContent(getContent())), []);
  const sections = parseSections(content.politiqueRemboursement);
  return (
    <LegalPageLayout title="Politique de remboursement">
      {sections.map((s) => (
        <div key={s.title}>
          <h2>{s.title}</h2>
          {s.body.split("\n").filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
        </div>
      ))}
    </LegalPageLayout>
  );
}
