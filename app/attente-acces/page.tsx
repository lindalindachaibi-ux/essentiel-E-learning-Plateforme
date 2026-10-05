git add -A -- . ':(exclude)NUL'import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export default async function AttenteAccesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/attente-acces");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_blocked")
    .eq("id", user.id)
    .single();

  if (!profile || profile.is_blocked) redirect("/");
  if (profile.role !== "formateur") redirect(`/${profile.role}`);

  return (
    <main className="flex min-h-screen items-center justify-center bg-beige-100 px-5 py-10">
      <section className="w-full max-w-xl border border-olive-200 bg-[#fffdf8] p-8 text-center shadow-sm md:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">
          Espace formateur
        </p>
        <h1 className="mt-4 font-serif text-4xl text-olive-800">
          Demandez votre accès formateur
        </h1>
        <p className="mt-5 text-sm leading-7 text-ink/70">
          Contactez notre équipe pour demander l’accès à votre espace formateur.
        </p>
        <a
          href="https://wa.me/21623163109?text=Bonjour%2C%20je%20souhaite%20demander%20un%20acc%C3%A8s%20%C3%A0%20l%27espace%20formateur."
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex items-center justify-center bg-olive-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-gold-600"
        >
          Demander l’accès
        </a>
        <Link
          href="/"
          className="mt-4 inline-flex items-center justify-center px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-olive-700 hover:text-gold-600"
        >
          Retour à l’accueil
        </Link>
      </section>
    </main>
  );
}