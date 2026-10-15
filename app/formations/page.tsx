import Link from "next/link";
import { createClient } from "../../lib/supabase/server";

const featuredFormationOrder = new Map([
  ["f8cc297c-05fc-4f02-bc9e-c10794183a06", 0],
  ["80e0a54d-dc84-4bf6-9119-4a6ba8ebeaa3", 1],
]);

export default async function FormationsCatalogPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("formations")
    .select("id, titre, slug, description, prix, image_url, mode")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  const formations = [...(data ?? [])].sort((a, b) =>
    (featuredFormationOrder.get(a.id) ?? Number.MAX_SAFE_INTEGER)
    - (featuredFormationOrder.get(b.id) ?? Number.MAX_SAFE_INTEGER)
  );
  const featured = formations[0];

  return (
    <main className="min-h-screen bg-[#f5f3ec] text-[#26332d]">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-10">
        <Link href="/" className="font-serif text-3xl font-semibold text-olive-800">
          Essenti<span className="text-gold-600">&apos;</span>Elle
        </Link>
        <Link href="/" className="text-xs font-semibold uppercase tracking-[0.14em] text-olive-800 transition-colors hover:text-gold-700">
          Retour à l&apos;accueil <span aria-hidden="true">↗</span>
        </Link>
      </nav>

      <header className="relative isolate flex min-h-[300px] items-end overflow-hidden bg-[#26332d] px-5 py-10 text-[#fffdf8] md:min-h-[380px] lg:px-10 lg:py-14">
        {featured?.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={featured.image_url}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1e2b25]/95 via-[#1e2b25]/75 to-[#1e2b25]/25" />
        <div className="relative mx-auto w-full max-w-7xl">
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#e5c991]">Essenti&apos;Elle · Institut de formation</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl font-medium leading-[0.98] md:text-7xl">Le catalogue des formations</h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-white/75 md:text-base">
            Des parcours choisis pour approfondir votre pratique et faire évoluer votre expertise du bien-être.
          </p>
          <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#e5c991]">
            {formations.length} parcours {formations.length > 1 ? "disponibles" : "disponible"}
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-14 md:py-20 lg:px-10">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#c9c7b8] pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-700">Apprendre, pratiquer, évoluer</p>
            <h2 className="mt-2 font-serif text-4xl font-medium text-olive-900 md:text-5xl">Toutes nos formations</h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-[#596057]">
            Chaque parcours associe des contenus accessibles en ligne à des connaissances applicables dans votre pratique.
          </p>
        </div>

        {formations.length === 0 ? (
          <p className="border-y border-[#c9c7b8] py-12 text-center font-serif text-2xl text-olive-800">
            Les prochains parcours seront bientôt disponibles.
          </p>
        ) : (
          <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {formations.map((formation, index) => (
              <article key={formation.id} className="group flex min-w-0 flex-col">
                <Link href={`/formations/${encodeURIComponent(formation.slug)}`} className="relative block aspect-[4/3] overflow-hidden bg-[#dfe3d8]">
                  {formation.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={formation.image_url}
                      alt={formation.titre}
                      loading={index > 2 ? "lazy" : "eager"}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                    />
                  ) : (
                    <div className="flex h-full items-end bg-[linear-gradient(145deg,#dfe3d8,#c9cfbf_55%,#e7ddc8)] p-6 font-serif text-3xl text-olive-800/70">
                      Essenti&apos;Elle
                    </div>
                  )}
                  <span className="absolute left-4 top-4 bg-[#fffdf8]/95 px-3 py-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-olive-900">
                    {formation.mode === "hybride" ? "En ligne & pratique" : "Formation en ligne"}
                  </span>
                </Link>

                <div className="flex flex-1 flex-col border-b border-[#c9c7b8] pb-5 pt-5">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="max-w-[75%] font-serif text-2xl font-medium leading-tight text-olive-900 md:text-[1.75rem]">
                      {formation.titre}
                    </h3>
                    <p className="shrink-0 text-right">
                      <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-[#72756c]">Tarif</span>
                      <span className="mt-1 inline-flex items-baseline gap-1 font-serif text-2xl text-olive-900">
                        {formation.prix}<span className="font-sans text-[10px] font-semibold uppercase text-gold-700">DT</span>
                      </span>
                    </p>
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-6 text-[#596057]">
                    {formation.description || "Un parcours professionnel pour enrichir votre pratique du bien-être."}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <Link
                      href={`/formations/${encodeURIComponent(formation.slug)}`}
                      className="text-[10px] font-semibold uppercase tracking-[0.14em] text-olive-800 underline decoration-gold-600 underline-offset-4 transition-colors hover:text-gold-700"
                    >
                      Découvrir le programme
                    </Link>
                    <Link
                      href={`/formations/${encodeURIComponent(formation.slug)}/inscription`}
                      className="inline-flex items-center gap-2 bg-olive-800 px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-gold-700"
                    >
                      S&apos;inscrire <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-[#c9c7b8] bg-[#e9e7dd] px-5 py-6 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-xs text-[#596057] sm:flex-row sm:items-center">
          <span>Essenti&apos;Elle · Formation bien-être</span>
          <Link href="/" className="font-semibold uppercase tracking-[0.12em] text-olive-800 hover:text-gold-700">Retour à l&apos;accueil ↑</Link>
        </div>
      </footer>
    </main>
  );
}