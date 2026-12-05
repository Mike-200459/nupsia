import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

interface LegalPageLayoutProps {
  title: string;
  updatedAt?: string;
  children: ReactNode;
}

export function LegalPageLayout({
  title,
  updatedAt = "Dernière mise à jour : [À REMPLIR : date]",
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-hero-mesh text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-base font-semibold text-foreground shadow-soft transition-colors hover:border-primary hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour à l'accueil
        </Link>

        <h1 className="mt-6 text-3xl font-extrabold text-foreground sm:text-4xl">{title}</h1>
        <p className="mt-2 text-base text-muted-foreground">{updatedAt}</p>

        <div className="mt-8 space-y-6 rounded-3xl border border-border bg-surface p-6 text-base shadow-soft sm:p-10 [&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-foreground [&_h2]:first:mt-0 [&_p]:mt-2 [&_p]:text-muted-foreground [&_ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ul]:text-muted-foreground">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}