// app/stage-france/page.tsx
import StageFrance from "../../components/Stagefrance";

export const metadata = {
  title: "Stages professionnels de santé en France 2027 | Essenti'Elle",
  description:
    "Stages d'immersion professionnelle de santé en France pour les professionnelles exerçant en Tunisie : calendrier 2027, programme, conditions.",
};

export default function StageFrancePage() {
  return (
    <main className="min-h-screen">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 lg:px-8">
        <a href="/" className="font-serif text-3xl font-semibold tracking-tight text-[#536044]">
          Essenti<span className="text-[#b48b4a]">&apos;</span>Elle
        </a>
        <a
          href="/"
          className="text-xs font-semibold uppercase tracking-[0.18em] text-[#536044] hover:text-[#b48b4a]"
        >
          ← Retour à l&apos;accueil
        </a>
      </nav>

      <StageFrance />
    </main>
  );
}