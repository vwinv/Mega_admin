import { Header } from "@/components/admin/header";

type Props = {
  title: string;
  description: string;
  phase?: string;
};

export function ModulePlaceholder({
  title,
  description,
  phase = "Phase 1+",
}: Props) {
  return (
    <>
      <Header title={title} subtitle={description} />
      <div className="px-6 pb-12 sm:px-8 lg:px-10">
        <div className="mega-grid-dark max-w-xl rounded-[2rem] border border-[var(--panel-border)] px-6 py-10 sm:px-8">
          <p className="text-xs font-semibold tracking-[0.2em] text-[var(--accent)] uppercase">
            Module prévu — {phase}
          </p>
          <p className="mt-4 text-lg font-bold tracking-tight text-white">
            Bientôt disponible
          </p>
          <p className="mt-3 text-sm leading-relaxed text-white/60">
            Ce domaine est défini dans l’architecture fonctionnelle. Le socle
            (auth, permissions, navigation) est prêt ; l’implémentation métier
            arrivera dans une vague ultérieure.
          </p>
        </div>
      </div>
    </>
  );
}
