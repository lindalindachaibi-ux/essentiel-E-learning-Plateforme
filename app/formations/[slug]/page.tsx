import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";

type Lesson = {
  id: string;
  titre: string;
  description: string | null;
  position: number;
};

type Chapter = {
  id: string;
  titre: string;
  description: string | null;
  position: number;
  lecons: Lesson[];
};

type Module = {
  id: string;
  titre: string;
  description: string | null;
  position: number;
  chapitres: Chapter[];
};

export default async function FormationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  // Next.js récent : params est une Promise, il faut l'attendre
  const { slug: rawSlug } = await params;

  // Le slug peut arriver encodé (R%C3%A9flexologie, Nutrition-%26-Sport)
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug).normalize("NFC");
  } catch {
    slug = rawSlug;
  }

  const supabase = await createClient();
  const { data: formation } = await supabase
    .from("formations")
    .select("id, titre, slug, description, prix, image_url, mode")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!formation) notFound();

  const { data: modulesData } = await supabase
    .from("modules")
    .select("id, titre, description, position, chapitres(id, titre, description, position, lecons(id, titre, description, position))")
    .eq("formation_id", formation.id)
    .order("position");

  const modules = (modulesData ?? []) as Module[];

  return (
    <main className="min-h-screen bg-beige-100 px-5 py-8 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-xs font-semibold uppercase tracking-[0.16em] text-olive-700 hover:text-gold-600">
          ← Retour à l&apos;accueil
        </Link>

        <section className="mt-8 overflow-hidden border border-olive-200 bg-white/80">
          {formation.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={formation.image_url} alt={formation.titre} className="max-h-80 w-full object-cover" />
          )}
          <div className="p-7 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Formation Essenti&apos;Elle</p>
            <h1 className="mt-3 text-5xl text-olive-800">{formation.titre}</h1>
            <p className="mt-5 max-w-3xl text-sm leading-7 text-ink/65">{formation.description}</p>
            <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-semibold uppercase tracking-[0.14em] text-olive-700">
              <span>{formation.mode || "En ligne"}</span>
              <span>{formation.prix} DT</span>
            </div>
            <Link
              href={`/formations/${encodeURIComponent(formation.slug)}/inscription`}
              className="mt-8 inline-flex bg-olive-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-gold-600"
            >
              S&apos;inscrire à la formation <span className="ml-3 text-base">→</span>
            </Link>
          </div>
        </section>

        <section className="mt-10">
          <div className="border-b border-olive-200 pb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Le parcours</p>
            <h2 className="mt-2 text-3xl text-olive-800">Module, chapitres et leçons</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink/60">Découvrez l&apos;organisation du parcours. Les supports complets sont accessibles après inscription et validation du paiement.</p>
          </div>

          {modules.length === 0 ? (
            <p className="mt-6 border border-olive-200 bg-white/80 px-6 py-8 text-sm leading-6 text-ink/60">Le programme détaillé sera visible dans votre espace élève après votre inscription.</p>
          ) : (
            <div className="mt-6 space-y-5">
              {modules.map((module) => (
                <article key={module.id} className="border border-olive-200 bg-white/80 p-6 md:p-8">
                  <div className="flex gap-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-olive-700 font-serif text-xl text-white">{module.position}</span>
                    <div>
                      <h3 className="text-2xl text-olive-800">{module.titre}</h3>
                      {module.description && <p className="mt-2 text-sm leading-6 text-ink/60">{module.description}</p>}
                    </div>
                  </div>
                  <div className="mt-6 grid gap-3 md:grid-cols-2">
                    {[...(module.chapitres || [])].sort((a, b) => a.position - b.position).map((chapter) => (
                      <div key={chapter.id} className="border-l-2 border-gold-500 bg-beige-50 px-4 py-4">
                        <h4 className="text-lg text-olive-800">{chapter.titre}</h4>
                        {chapter.description && <p className="mt-1 text-sm leading-6 text-ink/60">{chapter.description}</p>}
                        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-gold-600">{chapter.lecons?.length || 0} leçons</p>
                        <ul className="mt-2 space-y-1 text-sm text-ink/65">
                          {[...(chapter.lecons || [])].sort((a, b) => a.position - b.position).map((lesson) => <li key={lesson.id}>• {lesson.titre}</li>)}
                        </ul>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}