import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { FormEvent, useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { title: "Connexion administrateur — Nupsia" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((data: { authenticated?: boolean }) => {
        if (active && data.authenticated) {
          navigate({ to: "/admin" });
        }
      })
      .finally(() => active && setChecking(false));
    return () => {
      active = false;
    };
  }, [navigate]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await response.json()) as { authenticated?: boolean; error?: string };

      if (!response.ok || !data.authenticated) {
        setError(data.error ?? "Impossible de vous connecter.");
        return;
      }

      await navigate({ to: "/admin", replace: true });
    } catch {
      setError("Connexion indisponible. Vérifiez votre réseau puis réessayez.");
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f6fa]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
      </div>
    );
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5f6fa] px-4 py-10">
      <div className="absolute left-[-120px] top-[-120px] h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute bottom-[-140px] right-[-100px] h-96 w-96 rounded-full bg-amber/20 blur-3xl" />

      <section className="relative w-full max-w-md rounded-3xl border border-border bg-white p-6 shadow-[0_24px_70px_-30px_rgba(46,42,38,0.35)] sm:p-8">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Retour au site
        </a>

        <div className="mt-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-white">
          <ShieldCheck className="h-7 w-7 text-amber" />
        </div>

        <div className="mt-5">
          <p className="text-sm font-bold text-primary">Nupsia Administration</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold">Bienvenue à nouveau</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Connectez-vous pour accéder au panneau d'administration.</p>
        </div>

        <form onSubmit={submit} className="mt-7 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-bold">Adresse e-mail</span>
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@nupsia.com"
              className="h-12 w-full rounded-xl border border-border bg-white px-4 text-sm outline-none transition-shadow focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-bold">Mot de passe</span>
            <div className="relative">
              <LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Votre mot de passe"
                className="h-12 w-full rounded-xl border border-border bg-white pl-11 pr-12 text-sm outline-none transition-shadow focus:border-primary focus:ring-4 focus:ring-primary/10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          {error && (
            <div role="alert" className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm font-semibold text-destructive">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-brand inline-flex h-12 w-full items-center justify-center rounded-xl px-5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">Accès réservé à l'administrateur Nupsia.</p>
      </section>
    </main>
  );
}
