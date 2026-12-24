import { LoginForm } from "@/components/auth/login-form";

export const instant = false;

export default function LoginPage() {
  return (
    <main className="mega-grid relative flex min-h-full flex-1 flex-col">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(228,69,69,0.08),transparent_55%)]" />

      <header className="relative z-10 flex items-center px-6 py-5 sm:px-8 lg:px-10">
        <img
          src="/assets/imagevertical.png"
          alt="MEGA"
          width={182}
          height={495}
          className="h-28 w-auto sm:h-36"
          decoding="async"
        />
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-10 px-6 pb-12 lg:flex-row lg:items-center lg:gap-16 lg:px-10">
        <section className="max-w-xl lg:flex-1">
          <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl lg:text-6xl">
            Accéder à{" "}
            <span className="text-[var(--accent)]">Central.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            Le système d’information de MEGA — commercial, projets, finance et
            solutions, depuis un espace unique.
          </p>
          <p className="mt-8 text-xs font-semibold tracking-[0.18em] text-[var(--accent)] uppercase">
            CRM · ERP · Solutions
          </p>
        </section>

        <section className="w-full max-w-md lg:flex-none">
          <div className="mega-grid-dark rounded-[2rem] border border-[var(--panel-border)] p-7 shadow-[0_24px_80px_rgba(0,0,0,0.18)] sm:p-8">
            <div className="mb-7">
              <p className="text-xs font-semibold tracking-[0.2em] text-white/45 uppercase">
                Authentification
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">
                Connexion
              </h2>
              <p className="mt-2 text-sm text-[var(--panel-muted)]">
                Utilisez vos identifiants MEGA Central.
              </p>
            </div>
            <LoginForm />
          </div>
          <p className="mt-5 text-center text-xs text-[var(--muted)]">
            © 2026 MEGA · Dakar, SN
          </p>
        </section>
      </div>
    </main>
  );
}
