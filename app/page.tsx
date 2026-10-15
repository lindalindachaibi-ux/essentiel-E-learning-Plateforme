import { createClient } from "../lib/supabase/server";
import HomeImageCarousel, { type CarouselImage } from "../components/HomeImageCarousel";

const featuredFormationOrder = new Map([
  ["f8cc297c-05fc-4f02-bc9e-c10794183a06", 0],
  ["80e0a54d-dc84-4bf6-9119-4a6ba8ebeaa3", 1],
]);

const centreImages: CarouselImage[] = [
  {
    src: "/Images/Salle%20de%20soins%20moderne%20et%20lumineuse.png",
    alt: "Espace de soins du centre Essenti'Elle",
    credit: "Centre Essenti'Elle",
  },
  {
    src: "/Images/Salle%20de%20th%C3%A9rapie%20moderne%20et%20%C3%A9pur%C3%A9e.png",
    alt: "Cabinet de soins et de consultation du centre Essenti'Elle",
    credit: "Centre Essenti'Elle",
  },
  {
    src: "/Images/salle%20de%20formation.png",
    alt: "Salle de formation du centre Essenti'Elle",
    credit: "Centre Essenti'Elle",
  },
  {
    src: "/Images/coin.png",
    alt: "Coin détente du centre Essenti'Elle",
    credit: "Centre Essenti'Elle",
  },
  {
    src: "/Images/Réception-moderne.png",
    alt: "Accueil du centre Essenti'Elle",
    credit: "Centre Essenti'Elle",
  },
  {
    src: "/Images/salle%20d%27attente.png",
    alt: "Salle d'attente du centre Essenti'Elle",
    credit: "Centre Essenti'Elle",
  },
  {
    src: "/Images/salle%20de%20r%C3%A9union.png",
    alt: "Salle de réunion du centre Essenti'Elle",
    credit: "Centre Essenti'Elle",
  },
  {
    src: "/Images/salle%20de%20r%C3%A9union%201.png",
    alt: "Espace de réunion et de formation du centre Essenti'Elle",
    credit: "Centre Essenti'Elle",
  },
];

const djerbaImages: CarouselImage[] = [
  {
    src: "https://images.unsplash.com/photo-1627298628183-ab85392ea27b?auto=format&fit=crop&w=1200&q=80",
    alt: "Plage ensoleillée de Djerba, entre sable et mer Méditerranée",
    creditUrl: "https://unsplash.com/photos/people-on-beach-during-daytime-nEkkyuW8zas",
  },
  {
    src: "https://images.unsplash.com/photo-1635283860905-b0a0012ddf3c?auto=format&fit=crop&w=1200&q=80",
    alt: "Architecture traditionnelle d'un édifice de l'île de Djerba",
    creditUrl: "https://unsplash.com/photos/a-large-white-building-sitting-in-the-middle-of-a-desert-EeKhGQ0_mRs",
  },
];

export default async function HomePage() {
  const supabase = await createClient();

  // RLS laisse passer uniquement is_published = true pour un visiteur anonyme
  const { data: formations } = await supabase
    .from("formations")
    .select("id, titre, slug, description, prix, image_url, mode")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  const formationsAffichees = (formations ?? []).map((formation) => ({
    ...formation,
    duree: "Parcours en ligne",
    public: "Accessible à toutes et tous",
    categorie: "Formation bien-être",
  })).sort((a, b) =>
    (featuredFormationOrder.get(a.id) ?? Number.MAX_SAFE_INTEGER)
    - (featuredFormationOrder.get(b.id) ?? Number.MAX_SAFE_INTEGER)
  ).slice(0, 3);

  return (
    <main className="min-h-screen">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 lg:px-8">
        <a href="/" className="font-serif text-3xl font-semibold tracking-tight text-olive-700">
          Essenti<span className="text-gold-600">&apos;</span>Elle
        </a>
        <a href="/login" className="text-xs font-semibold uppercase tracking-[0.18em] text-olive-700 hover:text-gold-600">
          Créer un compte / Se connecter
        </a>
      </nav>

      <section className="relative overflow-hidden border-y border-olive-200/70 bg-[#eef0e7] px-5 py-14 lg:px-8 lg:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[1.05fr_0.95fr]">
          <div className="animate-fade-up">
            <p className="mb-4 font-script text-5xl leading-none text-gold-600">Le savoir-faire au cœur du bien-être</p>
            <h1 className="max-w-2xl text-5xl leading-[0.95] text-olive-800 md:text-7xl">
              Des formations pour révéler votre pratique.
            </h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-ink/70 md:text-base">
              Développez vos compétences à votre rythme grâce à des parcours accessibles, concrets et pensés pour les métiers de l&apos;accompagnement.
            </p>
            <a href="#formations" className="mt-8 inline-flex items-center bg-olive-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-olive-800">
              Découvrir les formations <span className="ml-4 text-lg leading-none">↓</span>
            </a>
          </div>
          <div className="animate-fade-up [animation-delay:160ms]">
            <HomeImageCarousel images={centreImages} label="Notre univers de pratique" />
          </div>
        </div>
      </section>

      <section className="border-b border-olive-200 bg-[#fffdf8] px-5 py-8 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2">
          <div className="border-l-2 border-gold-600 pl-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-700">Un vrai débouché professionnel</p>
            <p className="mt-2 font-serif text-2xl leading-tight text-olive-800">Possibilité d&apos;embauche à l&apos;issue de la formation</p>
          </div>
          <div className="border-l-2 border-gold-600 pl-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-700">Valorisez votre parcours</p>
            <p className="mt-2 font-serif text-2xl leading-tight text-olive-800">Certificat international délivré par Essenti&apos;Elle</p>
          </div>
        </div>
      </section>

      {/* Formations en vedette */}
      <section id="formations" className="mx-auto max-w-6xl px-5 py-20 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-olive-200 pb-6 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">À votre rythme, depuis chez vous</p>
            <h2 className="text-4xl text-olive-800 md:text-5xl">Nos formations à la une</h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-ink/60">Des savoirs utiles, une approche humaine et des outils directement applicables.</p>
        </div>

        {formationsAffichees.length === 0 ? (
          <p className="border border-olive-200 bg-white/70 px-6 py-10 text-center text-sm text-ink/60">
            Aucune formation publiée pour le moment.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {formationsAffichees.map((f) => (
              <article key={f.slug} className="group flex flex-col overflow-hidden border border-olive-200/80 bg-white/80 transition-transform duration-300 hover:-translate-y-1">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-olive-100">
                  {f.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={f.image_url}
                      alt={f.titre}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-olive-100 to-[#e8dec4] font-serif text-3xl text-olive-700/60">
                      Essenti&apos;Elle
                    </div>
                  )}
                  <span className="absolute left-4 top-4 z-10 bg-white/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-olive-700">
                    {f.categorie}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-end justify-between gap-3 border-b border-olive-100 pb-3">
                    <span className="pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-700">{f.duree}</span>
                    <div className="border-l-2 border-gold-500 pl-3 text-right">
                      <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-ink/45">Tarif</span>
                      <span className="mt-1 inline-flex items-baseline gap-1 font-serif font-bold leading-none text-olive-900">
                        <span className="text-3xl tabular-nums">{f.prix}</span>
                        <span className="font-sans text-xs font-semibold uppercase text-gold-700">DT</span>
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-3 text-2xl leading-tight text-olive-800">{f.titre}</h3>
                  <p className="mt-3 flex-1 text-sm leading-6 text-ink/65">{f.description}</p>
                  <p className="mt-5 border-t border-olive-100 pt-4 text-xs leading-5 text-ink/55">Public : {f.public}</p>
                  <div className="mt-5">
                    <a href={`/formations/${encodeURIComponent(f.slug)}/inscription`} className="inline-flex items-center justify-center bg-olive-700 px-3 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-gold-600">
                      S&apos;inscrire <span className="ml-2 text-base">→</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        {formationsAffichees.length > 0 && (
          <div className="mt-10 flex justify-center">
            <a
              href="/formations"
              className="inline-flex items-center gap-4 border border-olive-700 px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-olive-800 transition-colors hover:bg-olive-700 hover:text-white"
            >
              Découvrez nos formations <span aria-hidden="true" className="text-lg leading-none">→</span>
            </a>
          </div>
        )}
      </section>

      {/* Stage à l'étranger */}
      <section id="stage-etranger" className="relative overflow-hidden bg-[#fffdf8] px-5 py-20 lg:px-8 lg:py-24">
        <div className="absolute -right-20 top-10 h-56 w-56 rounded-full border border-gold-600/20" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.3fr_1fr] md:items-center">
          <div className="animate-fade-up">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Pour les professionnelles</p>
            <h2 className="text-4xl leading-none text-olive-800 md:text-5xl">Possibilité de stage à l&apos;étranger</h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-ink/65 md:text-base">
              Vous exercez déjà dans le bien-être ? Complétez votre parcours par un stage pratique à l&apos;étranger, pour enrichir vos techniques, découvrir d&apos;autres approches et développer votre réseau professionnel.
            </p>
            <a
              href="https://wa.me/21623163109"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center bg-olive-700 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-gold-600"
            >
              Nous contacter <span className="ml-4 text-lg leading-none">→</span>
            </a>
          </div>
          <ul className="space-y-4 border border-olive-200 bg-[#f1eee5] p-7 text-sm leading-6 text-ink/70">
            <li className="flex gap-3"><span className="text-gold-600">✦</span><span>Réservé aux professionnelles du bien-être</span></li>
            <li className="flex gap-3"><span className="text-gold-600">✦</span><span>Stage pratique encadré par des professionnels</span></li>
            <li className="flex gap-3"><span className="text-gold-600">✦</span><span>Échanges et partage d&apos;expériences à l&apos;international</span></li>
          </ul>
        </div>
      </section>
      {/* Formules */}
      <section id="contact" className="relative overflow-hidden border-y border-olive-200/70 bg-[#f1eee5] px-5 py-20 lg:px-8 lg:py-28">
        <div className="absolute -right-24 top-16 h-64 w-64 rounded-full border border-gold-600/20" aria-hidden="true" />
        <div className="absolute -left-32 bottom-0 h-72 w-72 rounded-full border border-olive-300/30" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center animate-fade-up">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Nos formules</p>
            <h2 className="text-4xl leading-none text-olive-800 md:text-6xl">Trois façons d&apos;apprendre avec Essenti&apos;Elle</h2>
            <p className="mt-5 text-sm leading-7 text-ink/65 md:text-base">
              Du parcours autonome à l&apos;immersion complète sur le terrain, choisissez le niveau d&apos;accompagnement qui correspond à votre projet.
            </p>
          </div>

          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            <article className="animate-fade-up border border-olive-200 bg-[#fffdf8] p-7 shadow-[0_16px_40px_rgba(48,53,43,0.05)] [animation-delay:120ms]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">Formule 1</p>
              <h3 className="mt-4 text-4xl text-olive-800">Essentielle</h3>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-olive-600">100% autonome</p>
              <ul className="mt-7 space-y-4 text-sm leading-6 text-ink/70">
                <li className="flex gap-3"><span className="text-gold-600">✦</span><span>Cours en ligne accessibles 24h/24, à votre propre rythme</span></li>
                <li className="flex gap-3"><span className="text-gold-600">✦</span><span>Modules structurés avec supports vidéo et documents</span></li>
                <li className="flex gap-3"><span className="text-gold-600">✦</span><span>Certificat PDF de réussite Essenti&apos;Elle à l&apos;issue du parcours</span></li>
              </ul>
              <a href="#formations" className="mt-8 inline-flex w-full items-center justify-center border border-olive-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-olive-700 transition-colors hover:bg-olive-700 hover:text-white">Je commence <span className="ml-3 text-base">→</span></a>
            </article>

            <article className="animate-fade-up border border-olive-200 bg-[#fffdf8] p-7 shadow-[0_16px_40px_rgba(48,53,43,0.05)] [animation-delay:240ms]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-600">Formule 2</p>
              <h3 className="mt-4 text-4xl text-olive-800">Accompagnée</h3>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-olive-600">Suivi mensuel</p>
              <ul className="mt-7 space-y-4 text-sm leading-6 text-ink/70">
                <li className="flex gap-3"><span className="text-gold-600">✦</span><span>Cours en ligne accessibles 24h/24, à votre propre rythme</span></li>
                <li className="flex gap-3"><span className="text-gold-600">✦</span><span>Modules structurés avec supports vidéo et documents</span></li>
                <li className="flex gap-3"><span className="text-gold-600">✦</span><span>Une visioconférence Google Meet par mois avec un formateur pour poser vos questions</span></li>
                <li className="flex gap-3"><span className="text-gold-600">✦</span><span>Certificat PDF de réussite Essenti&apos;Elle à l&apos;issue du parcours</span></li>
              </ul>
              <a href="#formations" className="mt-8 inline-flex w-full items-center justify-center border border-olive-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-olive-700 transition-colors hover:bg-olive-700 hover:text-white">Je m&apos;inscris <span className="ml-3 text-base">→</span></a>
            </article>

            <article className="relative animate-fade-up overflow-hidden border border-olive-700 bg-olive-700 p-7 text-white shadow-[0_20px_45px_rgba(83,96,68,0.2)] [animation-delay:360ms]">
              <span className="absolute right-0 top-0 bg-gold-600 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">La plus complète</span>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#e6c98f]">Formule 3</p>
              <h3 className="mt-4 text-4xl text-white">Premium</h3>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#e6c98f]">Immersion à Djerba</p>
              <ul className="mt-7 space-y-4 text-sm leading-6 text-white/80">
                <li className="flex gap-3"><span className="text-[#e6c98f]">✦</span><span>Cours en ligne accessibles 24h/24, à votre propre rythme</span></li>
                <li className="flex gap-3"><span className="text-[#e6c98f]">✦</span><span>Un stage pratique de 5 jours dans notre centre, hébergement inclus</span></li>
                <li className="flex gap-3"><span className="text-[#e6c98f]">✦</span><span>Encadrement par des professionnels du secteur</span></li>
                <li className="flex gap-3"><span className="text-[#e6c98f]">✦</span><span>Une activité demi-journée offerte à Djerba par notre centre</span></li>
                <li className="flex gap-3"><span className="text-[#e6c98f]">✦</span><span>Certificat original et kit offert, remis lors de la fête de clôture</span></li>
              </ul>
              <a href="#formations" className="mt-8 inline-flex w-full items-center justify-center bg-[#e6c98f] px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-olive-800 transition-colors hover:bg-white">Je réserve ma place <span className="ml-3 text-base">→</span></a>
            </article>
          </div>

          <div className="mt-16 grid items-center gap-10 border-t border-olive-200 pt-10 md:grid-cols-[1fr_1fr]">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">L&apos;expérience Premium</p>
              <h3 className="text-3xl text-olive-800 md:text-4xl">Une immersion complète à Djerba</h3>
              <p className="mt-3 max-w-xl text-sm leading-6 text-ink/65">Cinq jours pour mettre en pratique ce que vous avez appris en ligne, aux côtés de professionnels du bien-être, dans notre centre avec hébergement inclus. Une activité demi-journée sur l&apos;île vous est offerte pour prolonger l&apos;expérience.</p>
              <div className="mt-8 flex gap-8">
                <div className="border-l border-olive-200 pl-5">
                  <p className="text-4xl text-olive-800">4×</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-ink/60">sessions ouvertes par an</p>
                </div>
                <div className="border-l border-olive-200 pl-5">
                  <p className="text-4xl text-olive-800">5</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.16em] text-ink/60">jours de stage intensif</p>
                </div>
              </div>
            </div>
            <HomeImageCarousel images={djerbaImages} label="Djerba, côté immersion" />
          </div>

          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-xs font-semibold uppercase tracking-[0.14em] text-olive-700">
            <span>5 jours sur place</span><span>Hébergement inclus</span><span>Encadrement professionnel</span><span>Activité offerte à Djerba</span>
          </div>
        </div>
      </section>


      <footer>
        <div className="wrap">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="brand" style={{ marginBottom: "14px" }}>
                <span className="brand-name serif">Essenti&apos;Elle</span>
                <span className="brand-tag script"> Formation   Bien-être</span>
              </div>
              <p style={{ maxWidth: "280px" }}>
                Centre de formation professionnelle 100% féminin — bien-être et
                développement personnel.
              </p>
            </div>
            <div>
              <h5>Contact</h5>
              <a href="https://wa.me/21623163109">WhatsApp Tunisie</a>
              <a href="https://www.tiktok.com/@essentielle.formation.tn" target="_blank" rel="noopener noreferrer">TikTok</a>
              <a href="https://www.instagram.com/essentielle_formation_bienetre/" target="_blank" rel="noopener noreferrer">Instagram</a>
              <a href="https://www.facebook.com/profile.php?id=61593057701789" target="_blank" rel="noopener noreferrer">Facebook</a>
              <a href="mailto:contact@essentielle-bienetre.com">contact@essentielle-bienetre.com</a>
            </div>
            <div>
              <h5>Informations</h5>
              <a href="/mentions-legales">Mentions légales</a>
              <a href="/cgv">CGV</a>
              <a href="/formations">Catalogue des formations</a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Essenti&apos;Elle. Tous droits réservés.</span>
            <span>Design maquette — aperçu de travail</span>
          </div>
        </div>
      </footer>
    </main>
  );
}