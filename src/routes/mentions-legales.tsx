import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LegalPageLayout } from "@/components/LegalPageLayout";
import { getContent, subscribeContent, parseSections, type SiteContent } from "@/lib/content-store";

export const Route = createFileRoute("/mentions-legales")({
  head: () => ({
    meta: [
      { title: "Mentions legales - Nupsia" },
      { name: "description", content: "Mentions legales du site Nupsia." },
      { property: "og:title", content: "Mentions legales - Nupsia" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/mentions-legales" },
    ],
    links: [{ rel: "canonical", href: "/mentions-legales" }],
  }),
  component: MentionsLegalesPage,
});

function MentionsLegalesPage() {
  const [content, setContent] = useState<SiteContent>(() => getContent());
  useEffect(() => subscribeContent(() => setContent(getContent())), []);
  const sections = parseSections(content.mentionsLegales);
  return (
    <LegalPageLayout title="Mentions legales">
      {sections.map((s) => (
        <div key={s.title}>
          <h2>{s.title}</h2>
          {s.body.split("\n").filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
        </div>
      ))}
    </LegalPageLayout>
  );
}
