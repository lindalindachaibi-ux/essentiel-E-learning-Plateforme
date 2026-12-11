import { createClient } from "../lib/supabase/server";
import Image from "next/image";
import HomeImageCarousel, { type CarouselImage } from "../components/HomeImageCarousel";

const featuredFormationOrder = new Map([
  ["f8cc297c-05fc-4f02-bc9e-c10794183a06", 0],
  ["80e0a54d-dc84-4bf6-9119-4a6ba8ebeaa3", 1],
]);

const centreImages: CarouselImage[] = [
  { src: "/Images/Salle%20de%20soins%20moderne%20et%20lumineuse.png", alt: "Espace de soins du centre Essenti'Elle", credit: "Centre Essenti'Elle" },
  { src: "/Images/Salle%20de%20th%C3%A9rapie%20moderne%20et%20%C3%A9pur%C3%A9e.png", alt: "Cabinet de soins et de consultation du centre Essenti'Elle", credit: "Centre Essenti'Elle" },
  { src: "/Images/salle%20de%20formation.png", alt: "Salle de formation du centre Essenti'Elle", credit: "Centre Essenti'Elle" },
  { src: "/Images/coin.png", alt: "Coin détente du centre Essenti'Elle", credit: "Centre Essenti'Elle" },
  { src: "/Images/Réception-moderne.png", alt: "Accueil du centre Essenti'Elle", credit: "Centre Essenti'Elle" },
  { src: "/Images/salle%20d%27attente.png", alt: "Salle d'attente du centre Essenti'Elle", credit: "Centre Essenti'Elle" },
  { src: "/Images/salle%20de%20r%C3%A9union.png", alt: "Salle de réunion du centre Essenti'Elle", credit: "Centre Essenti'Elle" },
  { src: "/Images/salle%20de%20r%C3%A9union%201.png", alt: "Espace de réunion et de formation du centre Essenti'Elle", credit: "Centre Essenti'Elle" },
];

const djerbaImages: CarouselImage[] = [
  {
    src: "https://images.unsplash.com/photo-1627298628183-ab85392ea27b?auto=format&fit=crop&w=1200&q=80",
    alt: "Plage ensoleillée de Djerba, entre sable et mer Méditerranée",
    creditUrl: "https://unsplash.com/photos/people-on-beach-during-daytime-nEkkyuW8zas",
    
  },
  {
    src: "Chevaux-sellés-au-bord-de-l’océan.webp?auto=format&fit=crop&w=1200&q=80",
    alt: "Chevaux sellés au bord del’océan.webp",
    creditUrl: "Chevaux-sellés-au-bord-de-l’océan.webp",
    credit:"Activité : balade à cheval"
  },
  {
   src: "activité-qoad.webp?auto=format&fit=crop&w=1200&q=80",
    alt: "activité-qoad",
    creditUrl: "activité-qoad.webp",
    credit: "Activité : balade en Quad" 
  },
   {
   src: "clinique-echifa.webp?auto=format&fit=crop&w=1200&q=80",
    alt: "Pôle Hospitalier International ECHIFA",
    creditUrl: "clinique-echifa.webp",
    credit: "Clinique ECHIFA" 
  },
   {
    src: "/logos/Locationscoot.webp",
    alt: "Location de scooters à Djerba",
    creditUrl: "/logos/Locationscoot.webp",
    credit: "Location de scooters à Djerba"
  },
   {
    src: "/logos/oasis-bien-etre.webp",
    alt: "Oasis du Bien-être",
    creditUrl: "/logos/oasis-bien-etre.webp",
    credit: "Oasis du Bien-être"
  },
  {
    src: "/tunisie.jpeg",
    alt: "Tunisie ",
    creditUrl: "/tunisie.jpeg",
    credit: "Tunisie pour s'amuser"
  },
  
];

const focus =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600";
const btnPrimary = `inline-flex items-center justify-center bg-olive-700 px-7 py-3.5 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-olive-800 ${focus}`;
const btnOutline = `inline-flex items-center justify-center border border-olive-700 px-7 py-3.5 text-sm font-semibold tracking-wide text-olive-800 transition-colors hover:bg-olive-700 hover:text-white ${focus}`;

const steps = [
  { t: "Créez votre compte", d: "L'inscription est gratuite et prend quelques minutes." },
  { t: "Choisissez votre formation", d: "Parcourez le catalogue et sélectionnez la formule qui vous convient." },
  { t: "Réglez en ligne", d: "Votre paiement débloque immédiatement l'accès aux cours." },
  { t: "Étudiez et obtenez votre certificat", d: "Modules, quiz de validation, examen final, puis certificat à télécharger." },
];

const atouts = [
  { t: "Cours en vidéo, audio et PDF", d: "Des supports variés pour chaque leçon." },
  { t: "Quiz à chaque module", d: "Validez vos acquis avant de passer au suivant." },
  { t: "Certificat Essenti'Elle", d: "Délivré à l'issue de votre parcours." },
  { t: "Accès 24h/24", d: "Depuis chez vous, à votre rythme." },
];

/* Icône avion (SVG) : s'affiche partout, contrairement à certains emojis */
function PlaneIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
    </svg>
  );
}

/* Drapeau de la France (SVG) : l'emoji 🇫🇷 s'affiche « FR » sur Windows */
function FranceFlag({ className = "h-5 w-7" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 3 2"
      className={`${className} border border-olive-200`}
      role="img"
      aria-label="Drapeau de la France"
    >
      <rect width="1" height="2" x="0" fill="#002654" />
      <rect width="1" height="2" x="1" fill="#ffffff" />
      <rect width="1" height="2" x="2" fill="#ed2939" />
    </svg>
  );
}

export default async function HomePage() {
  const supabase = await createClient();

  // RLS laisse passer uniquement is_published = true pour un visiteur anonyme
  const { data: formations } = await supabase
    .from("formations")
    .select("id, titre, slug, description, prix, image_url, mode")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  const formationsAffichees = (formations ?? [])
    .map((formation) => ({
      ...formation,
      duree: "Parcours en ligne",
      public: "Accessible à toutes et tous",
      categorie: "Formation bien-être",
    }))
    .sort(
      (a, b) =>
        (featuredFormationOrder.get(a.id) ?? Number.MAX_SAFE_INTEGER) -
        (featuredFormationOrder.get(b.id) ?? Number.MAX_SAFE_INTEGER)
    )
    .slice(0, 3);

  return (
    <main className="min-h-screen bg-[#fffdf8]">
      {/* ───────── Header ───────── */}
      <header className="sticky top-0 z-40 border-b border-olive-200/70 bg-[#fffdf8]/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 lg:px-8" aria-label="Navigation principale">
          <a href="/" className={`flex min-w-0 items-center gap-2 text-olive-700 ${focus}`}>
            <Image
              src="/logos/Logo%20tunsie%20formation.jpeg"
              alt="Logo Essenti’Elle Formation Internationale et Développement des Compétences"
              width={860}
              height={860}
              className="h-11 w-11 shrink-0 rounded-full object-contain sm:h-14 sm:w-14"
            />
            <span className="min-w-0">
              <span className="block font-serif text-lg font-semibold tracking-tight sm:text-2xl">
                Essenti<span className="text-gold-600">&apos;</span>Elle
              </span>
              <span className="block max-w-[190px] text-[9px] font-medium leading-tight text-olive-700 sm:max-w-none sm:text-[10px]">
                Formation Internationale et Développement des Compétences
              </span>
            </span>
          </a>
          <div className="hidden items-center gap-9 text-sm font-medium text-olive-800 md:flex">
            <a href="#parcours" className="hover:text-gold-600">Comment ça marche</a>
            <a href="#formations" className="hover:text-gold-600">Formations</a>
            <a href="#formules" className="hover:text-gold-600">Formules</a>
            <a href="#immersion" className="hover:text-gold-600">Stage à Djerba</a>
          </div>
          <div className="flex items-center gap-5">
            <a href="/login" className="text-sm font-medium text-olive-800 hover:text-gold-600">Se connecter</a>
            <a href="/register" className="hidden bg-olive-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-olive-800 sm:inline-flex">
              Créer un compte
            </a>
          </div>
        </nav>
      </header>

      {/* ───────── Hero ───────── */}
      <section className="relative overflow-hidden bg-[#eef0e7] px-5 pb-20 pt-14 lg:px-8 lg:pb-28 lg:pt-20">
        <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-[1.05fr_0.95fr]">
          <div className="animate-fade-up motion-reduce:animate-none">
            <p className="font-script text-4xl leading-none text-gold-600 md:text-5xl">Le savoir-faire au cœur du bien-être</p>
            <h1 className="mt-5 max-w-xl text-5xl font-medium leading-[1.02] tracking-tight text-olive-800 md:text-6xl lg:text-7xl">
              Apprenez un métier du bien-être, entièrement en ligne.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-8 text-ink/70">
              La plateforme de formation du centre Essenti&apos;Elle : des cours en vidéo, audio et PDF, des quiz pour valider chaque module et un certificat à la fin de votre parcours.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#formations" className={btnPrimary}>Voir les formations</a>
              <a href="/register" className={btnOutline}>Créer mon compte</a>
            </div>
            <p className="mt-6 text-sm text-ink/55">
              Centre de formation 100 % féminin, basé à Djerba.
            </p>
          </div>

          <div className="relative pb-10 md:pb-0">
            <HomeImageCarousel images={centreImages} label="Notre centre à Djerba" />
            {/* Aperçu illustratif de l'espace élève 
            <div
              aria-hidden="true"
              className="absolute -bottom-2 left-3 hidden w-72 border border-olive-200 bg-[#fffdf8] p-5 shadow-[0_24px_60px_rgba(48,53,43,0.18)] md:block lg:-left-6"
            >
              <p className="text-xs font-semibold text-gold-700">Aperçu de votre espace élève</p>
              <p className="mt-1.5 font-serif text-xl leading-tight text-olive-800">Module 2 : Digestion &amp; Microbiote</p>
              <div className="mt-4 h-1.5 w-full bg-olive-100">
                <div className="h-full w-3/5 bg-gold-600" />
              </div>
              <p className="mt-2 text-xs text-ink/60">3 chapitres sur 5 terminés</p>
              <ul className="mt-4 space-y-2 border-t border-olive-100 pt-4 text-xs text-ink/70">
                <li className="flex justify-between gap-3"><span>Quiz du module</span><span className="font-semibold text-olive-700">Réussite à 80 %</span></li>
                <li className="flex justify-between gap-3"><span>Certificat</span><span className="font-semibold text-olive-700">En fin de parcours</span></li>
              </ul>
            </div>
            */}
          </div>
        </div>
      </section>

      {/* ───────── Atouts ───────── */}
      <section className="border-b border-olive-200/70 bg-[#fffdf8] px-5 py-12 lg:px-8">
        <dl className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {atouts.map((a) => (
            <div key={a.t} className="border-l-2 border-gold-600 pl-5">
              <dt className="font-serif text-xl leading-snug text-olive-800">{a.t}</dt>
              <dd className="mt-1.5 text-sm leading-6 text-ink/60">{a.d}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ───────── Parcours ───────── */}
      <section id="parcours" className="mx-auto max-w-6xl px-5 py-24 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-4xl leading-tight text-olive-800 md:text-5xl">De l&apos;inscription au certificat, en quatre étapes</h2>
          <p className="mt-4 text-base leading-7 text-ink/65">
            Essenti&apos;Elle vous accompagne du premier clic jusqu&apos;à la remise de votre certificat.
          </p>
        </div>
        <ol className="mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
          {steps.map((s, i) => (
            <li key={s.t} className="relative border-t border-olive-300 pt-6">
              <span className="absolute -top-[13px] left-0 flex h-6 w-6 items-center justify-center rounded-full bg-olive-700 text-xs font-semibold text-white">
                {i + 1}
              </span>
              <h3 className="text-xl leading-snug text-olive-800">{s.t}</h3>
              <p className="mt-2 text-sm leading-6 text-ink/65">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ───────── Formations ───────── */}
      <section id="formations" className="bg-[#f1eee5] px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <h2 className="text-4xl leading-tight text-olive-800 md:text-5xl">Nos formations à la une</h2>
              <p className="mt-4 text-base leading-7 text-ink/65">
                Des savoirs utiles, une approche humaine et des outils directement applicables.
              </p>
            </div>
            {formationsAffichees.length > 0 && (
              <a href="/formations" className="text-sm font-semibold text-olive-800 underline decoration-gold-600 decoration-2 underline-offset-8 hover:text-gold-700">
                Voir tout le catalogue
              </a>
            )}
          </div>

          {formationsAffichees.length === 0 ? (
            <p className="mt-12 border border-olive-200 bg-white/70 px-6 py-10 text-center text-sm text-ink/60">
              Aucune formation publiée pour le moment.
            </p>
          ) : (
            <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {formationsAffichees.map((f) => (
                <article
                  key={f.slug}
                  className="group flex flex-col overflow-hidden bg-[#fffdf8] shadow-[0_1px_0_rgba(48,53,43,0.08)] transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(48,53,43,0.12)]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-olive-100">
                    {f.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={f.image_url}
                        alt={f.titre}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-olive-100 to-[#e8dec4] font-serif text-3xl text-olive-700/60">
                        Essenti&apos;Elle
                      </div>
                    )}
                    <span className="absolute left-4 top-4 z-10 bg-[#fffdf8]/95 px-3 py-1 text-xs font-semibold text-olive-700">
                      {f.categorie}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <p className="text-xs font-medium text-gold-700">{f.duree}</p>
                    <h3 className="mt-2 text-2xl leading-tight text-olive-800">{f.titre}</h3>
                    <p className="mt-3 line-clamp-4 flex-1 text-sm leading-7 text-ink/65">{f.description}</p>
                    <p className="mt-5 text-xs text-ink/50">{f.public}</p>
                    <div className="mt-5 flex items-center justify-between gap-4 border-t border-olive-100 pt-5">
                      <p className="font-serif text-olive-900">
                        <span className="text-3xl font-bold tabular-nums">{f.prix}</span>
                        <span className="ml-1 font-sans text-xs font-semibold text-gold-700">DT</span>
                      </p>
                      <a
                        href={`/formations/${encodeURIComponent(f.slug)}/inscription`}
                        className={`inline-flex items-center bg-olive-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-gold-600 ${focus}`}
                      >
                        S&apos;inscrire
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ───────── Formules ───────── */}
      <section id="formules" className="mx-auto max-w-6xl px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-4xl leading-tight text-olive-800 md:text-5xl">Trois façons d&apos;apprendre avec Essenti&apos;Elle</h2>
          <p className="mt-4 text-base leading-7 text-ink/65">
            Du parcours autonome à l&apos;immersion complète sur le terrain, choisissez le niveau d&apos;accompagnement qui correspond à votre projet.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {/* Formule 1 */}
          <article className="flex flex-col border border-olive-200 bg-[#fffdf8] p-8">
            <h3 className="text-4xl text-olive-800">Essentielle</h3>
            <p className="mt-1 text-sm font-medium text-gold-700">100 % autonome</p>
            <ul className="mt-8 flex-1 space-y-4 text-sm leading-6 text-ink/70">
              <li className="flex gap-3"><span className="text-gold-600">✓</span><span>Cours en ligne accessibles 24h/24, à votre propre rythme</span></li>
              <li className="flex gap-3"><span className="text-gold-600">✓</span><span>Modules structurés avec supports vidéo et documents</span></li>
              <li className="flex gap-3"><span className="text-gold-600">✓</span><span>Certificat PDF de réussite Essenti&apos;Elle à l&apos;issue du parcours</span></li>
            </ul>
            <a href="#formations" className={`${btnOutline} mt-8 w-full`}>Je commence</a>
          </article>

          {/* Formule 2 */}
          <article className="flex flex-col border border-olive-200 bg-[#fffdf8] p-8">
            <h3 className="text-4xl text-olive-800">Accompagnée</h3>
            <p className="mt-1 text-sm font-medium text-gold-700">Suivi mensuel</p>
            <ul className="mt-8 flex-1 space-y-4 text-sm leading-6 text-ink/70">
              <li className="flex gap-3"><span className="text-gold-600">✓</span><span>Cours en ligne accessibles 24h/24, à votre propre rythme</span></li>
              <li className="flex gap-3"><span className="text-gold-600">✓</span><span>Modules structurés avec supports vidéo et documents</span></li>
              <li className="flex gap-3"><span className="text-gold-600">✓</span><span>Une visioconférence Google Meet par mois avec un formateur pour poser vos questions</span></li>
              <li className="flex gap-3"><span className="text-gold-600">✓</span><span>Certificat PDF de réussite Essenti&apos;Elle à l&apos;issue du parcours</span></li>
            </ul>
            <a href="#formations" className={`${btnOutline} mt-8 w-full`}>Je m&apos;inscris</a>
          </article>

          {/* Formule 3 */}
          <article className="relative flex flex-col bg-olive-700 p-8 text-white shadow-[0_30px_60px_rgba(83,96,68,0.28)] lg:-my-4 lg:py-12">
            <span className="absolute right-0 top-0 bg-gold-600 px-4 py-2 text-xs font-semibold text-white">La plus complète</span>
            <h3 className="text-4xl text-white">Premium</h3>
            <p className="mt-1 text-sm font-medium text-[#e6c98f]">Immersion à Djerba</p>
            <ul className="mt-8 flex-1 space-y-4 text-sm leading-6 text-white/85">
              <li className="flex gap-3"><span className="text-[#e6c98f]">✓</span><span>Cours en ligne accessibles 24h/24, à votre propre rythme</span></li>
              <li className="flex gap-3"><span className="text-[#e6c98f]">✓</span><span>Un stage pratique de 5 jours dans notre centre, hébergement inclus</span></li>
              <li className="flex gap-3"><span className="text-[#e6c98f]">✓</span><span>Encadrement par des professionnels du secteur</span></li>
              <li className="flex gap-3"><span className="text-[#e6c98f]">✓</span><span>Une activité demi-journée offerte à Djerba par notre centre</span></li>
              <li className="flex gap-3"><span className="text-[#e6c98f]">✓</span><span>Certificat original et kit offert, remis lors de la fête de clôture</span></li>
            </ul>
            <a href="#formations" className={`mt-8 inline-flex w-full items-center justify-center bg-[#e6c98f] px-7 py-3.5 text-sm font-semibold tracking-wide text-olive-800 transition-colors hover:bg-white ${focus}`}>
              Je réserve ma place
            </a>
          </article>
        </div>
      </section>

      {/* ───────── Immersion Djerba ───────── */}
      <section id="immersion" className="bg-[#f1eee5] px-5 py-24 lg:px-8">
        <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-2">
          <HomeImageCarousel images={djerbaImages} label="Djerba, côté immersion" />
          <div>
            <h2 className="text-4xl leading-tight text-olive-800 md:text-5xl">Une immersion de 5 jours à Djerba</h2>
            <p className="mt-5 max-w-lg text-base leading-8 text-ink/65">
              Mettez en pratique ce que vous avez appris en ligne, aux côtés de professionnels du bien-être, dans notre centre. L&apos;hébergement est inclus et une activité demi-journée sur l&apos;île vous est offerte.
            </p>
            <div className="mt-8 flex gap-10">
              <div className="border-l-2 border-gold-600 pl-5">
                {/* À vérifier : nombre de sessions par an */}
                <p className="font-serif text-5xl text-olive-800">4</p>
                <p className="mt-1 text-sm text-ink/60">sessions ouvertes par an</p>
              </div>
              <div className="border-l-2 border-gold-600 pl-5">
                <p className="font-serif text-5xl text-olive-800">5</p>
                <p className="mt-1 text-sm text-ink/60">jours de stage intensif</p>
              </div>
            </div>
            <ul className="mt-8 grid gap-x-8 gap-y-3 text-sm font-medium text-olive-800 sm:grid-cols-2">
              <li className="flex gap-2"><span className="text-gold-600">✓</span>5 jours sur place</li>
              <li className="flex gap-2"><span className="text-gold-600">✓</span>Hébergement inclus</li>
              <li className="flex gap-2"><span className="text-gold-600">✓</span>Encadrement professionnel</li>
              <li className="flex gap-2"><span className="text-gold-600">✓</span>Activité offerte à Djerba</li>
            </ul>
            <a href="/calenderstage" className={`${btnPrimary} mt-9`}>
              Découvrez notre programme <span aria-hidden="true" className="ml-3 text-lg leading-none">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* ───────── Stage à l'étranger ───────── */}
      <section id="stage-etranger" className="mx-auto max-w-6xl px-5 py-24 lg:px-8">
        <div className="grid gap-10 border border-olive-200 bg-[#fffdf8] p-8 md:grid-cols-[1.3fr_1fr] md:items-center md:p-12">
          <div>
            {/* Avion + drapeau de la France */}
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-olive-700 text-white">
                <PlaneIcon className="h-5 w-5" />
              </span>
              <FranceFlag className="h-6 w-9" />
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-700">Tunis – Paris</span>
            </div>
            <p className="text-sm font-semibold text-gold-700">Pour les professionnelles</p>
            <h2 className="mt-2 text-4xl leading-tight text-olive-800">Possibilité de stage à l&apos;étranger</h2>
            <p className="mt-4 max-w-xl text-base leading-8 text-ink/65">
              Vous exercez déjà dans le bien-être ? Complétez votre parcours par un stage pratique à l&apos;étranger pour enrichir vos techniques, découvrir d&apos;autres approches et développer votre réseau professionnel.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="/Stagefrancepage" className={btnPrimary}>
                Découvrez notre programme <span aria-hidden="true" className="ml-3 text-lg leading-none">→</span>
              </a>
              <a href="https://wa.me/21623163109" target="_blank" rel="noopener noreferrer" className={btnOutline}>
                Nous contacter sur WhatsApp
              </a>
            </div>
          </div>
          <ul className="space-y-4 border-l-2 border-gold-600 pl-6 text-sm leading-6 text-ink/70">
            <li>Réservé aux professionnelles du bien-être</li>
            <li>Stage pratique encadré par des professionnels</li>
            <li>Échanges et partage d&apos;expériences à l&apos;international</li>
          </ul>
        </div>
      </section>

      {/* ───────── Appel final ───────── */}
      <section className="bg-olive-800 px-5 py-20 text-center lg:px-8">
        <div className="mx-auto max-w-2xl">
          <h2 className="text-4xl leading-tight text-white md:text-5xl">Commencez votre formation dès aujourd&apos;hui</h2>
          <p className="mt-4 text-base leading-7 text-white/75">
            Créez votre compte gratuitement, choisissez votre formation et avancez à votre rythme.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href="/register" className={`inline-flex items-center justify-center bg-[#e6c98f] px-7 py-3.5 text-sm font-semibold tracking-wide text-olive-800 transition-colors hover:bg-white ${focus}`}>
              Créer mon compte
            </a>
            <a href="#formations" className={`inline-flex items-center justify-center border border-white/40 px-7 py-3.5 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-white hover:text-olive-800 ${focus}`}>
              Voir les formations
            </a>
          </div>
        </div>
      </section>
{/* COLLABORATIONS */}
<section className="collab">
  <div className="wrap">
    <div className="section-head reveal">
      <span className="label">Ils nous font confiance</span>
      <h2>Nos collaborations</h2>
    </div>
  </div>

  <div className="marquee">
    <div className="marquee-track">
      {[...Array(2)].map((_, i) => (
        <div className="marquee-group" key={i} aria-hidden={i === 1}>
          {[
            { src: "/logos/Locationscoot.webp", alt: "LocaScoot Djerba", caption: "Location de scooters à Djerba" },
             { src: "/logos/Essenti'elle_logo.jpg", alt: "Essenti'Elle Formation Bien-être France", caption: "Essenti'Elle Formation Bien-être  · France" },
            { src: "/logos/Écusson_protection_civile,_Tunisie.svg.webp", alt: "Écusson protection civile", caption: "Protection civile Tunisie" },
            { src: "/logos/oasis-bien-etre.webp", alt: "Oasis du Bien-être", caption: "Oasis du Bien-être" },
             { src: "/logos/Logo-soins.jpeg", alt: "Essenti'elle soins", caption: "Essenti'elle soins" },
          ].map((l) => (
            <div className="marquee-item" key={l.alt}>
  {/* eslint-disable-next-line @next/next/no-img-element */}
  <img src={l.src} alt={i === 0 ? l.alt : ""} />
  {l.caption && <span className="marquee-caption">{l.caption}</span>}
</div>
          ))}
        </div>
      ))}
    </div>
  </div>
</section>
      {/* ───────── Footer ───────── */}
      <footer className="bg-olive-900 px-5 py-16 text-white/75 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-serif text-3xl text-white">
              Essenti<span className="text-[#e6c98f]">&apos;</span>Elle
            </p>
            <p className="mt-4 max-w-xs text-sm leading-7">
              Centre de formation professionnelle 100 % féminin, spécialisé en bien-être et développement personnel.
            </p>
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <h2 className="mb-1 font-serif text-xl text-[#e6c98f]">Contact</h2>
            <a href="https://wa.me/20146674" className="hover:text-white">WhatsApp Tunisie</a>
            <a href="https://www.instagram.com/essentielle_formation_tunisie" target="_blank" rel="noopener noreferrer" className="hover:text-white">Instagram</a>
            <a href="https://www.facebook.com/profile.php?id=61596536648258" target="_blank" rel="noopener noreferrer" className="hover:text-white">Facebook</a>
            <a href="https://www.tiktok.com/@essentielle.formation.tn" target="_blank" rel="noopener noreferrer" className="hover:text-white">TikTok</a>
             <a href="https://www.linkedin.com/in/linda-chaibi-17474a443/" className="hover:text-white">LinkedIn</a>
            <a href="mailto:Essentielleformationtunisie@gmail.com" className="hover:text-white">Essentielleformationtunisie@gmail.com</a>
           
          </div>
          <div className="flex flex-col gap-3 text-sm">
            <h2 className="mb-1 font-serif text-xl text-[#e6c98f]">Informations</h2>
            <a href="/formations" className="hover:text-white">Catalogue des formations</a>
            <a href="/mentions-legales" className="hover:text-white">Mentions légales</a>
            <a href="/cgv" className="hover:text-white">CGV</a>
          </div>
        </div>
        <div className="mx-auto mt-12 max-w-6xl border-t border-white/15 pt-6 text-xs text-white/50">
          © 2026 Essenti&apos;Elle. Tous droits réservés.
        </div>
      </footer>
    </main>
  );
}