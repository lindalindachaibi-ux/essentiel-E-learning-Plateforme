// components/StagesCalendar.tsx
// Composant serveur (aucun hook) : peut être importé directement dans app/page.tsx

type Session = {
  saison: string;
  jours: string;
  mois: string;
  debut: string; // ISO, sert au calcul "session passée"
  fin: string;
  places: number;
};

const sessions: Session[] = [
  { saison: "Hiver", jours: "18 – 22", mois: "janvier 2027", debut: "2027-01-18", fin: "2027-01-22", places: 12 },
  { saison: "Printemps", jours: "12 – 16", mois: "avril 2027", debut: "2027-04-12", fin: "2027-04-16", places: 12 },
  { saison: "Été", jours: "7 – 11", mois: "juin 2027", debut: "2027-06-07", fin: "2027-06-11", places: 12 },
  { saison: "Automne", jours: "15 – 19", mois: "novembre 2027", debut: "2027-11-15", fin: "2027-11-19", places: 12 },
];

const programmeSemaine = [
  { horaire: "9h00 – 12h00", texte: "Découverte des activités professionnelles et participation aux missions adaptées à la formation." },
  { horaire: "12h00 – 14h00", texte: "Pause déjeuner." },
  { horaire: "14h00 – 17h00", texte: "Mise en pratique, observation et accompagnement par les professionnels." },
];

const vendredi = [
  "Remise des certificats de formation, sous réserve de validation du parcours",
  "Journée découverte et activités à Djerba",
  "Restauration offerte",
  "Rencontre et échanges entre les participantes",
  "Photos souvenirs et clôture du séjour",
];

const priseEnCharge = [
  "Organisation et coordination du stage en entreprise",
  "Hébergement offert pendant 4 nuits",
  "Accompagnement et suivi pédagogique",
  "Remise des certificats selon validation du parcours",
  "Journée d'activités et restauration offertes le dernier jour",
];

const aCharge = [
  "Transport aller-retour depuis leur ville jusqu'à Djerba",
  "Repas du lundi au jeudi",
  "Dépenses personnelles",
];

const conditions = [
  "Être inscrite à une formation sur la plateforme ESSENTI'ELLE",
  "Réserver sa place à l'avance",
  "Respecter les horaires et le règlement de l'entreprise d'accueil",
  "Participer aux activités professionnelles prévues",
];

function whatsappLink(session: Session) {
  const message = `Bonjour, je souhaite réserver une place pour le stage ${session.saison} (${session.jours} ${session.mois}) à Djerba.`;
  return `https://wa.me/21623163109?text=${encodeURIComponent(message)}`;
}

export default function StagesCalendar() {
  const aujourdhui = new Date();

  return (
    <section id="calendrier-stages" className="relative overflow-hidden border-y border-[#536044]/20 bg-[#f1eee5] px-5 py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-6xl">
        {/* En-tête */}
        <div className="mb-12 flex flex-col justify-between gap-4 border-b border-[#b48b4a]/40 pb-6 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#b48b4a]">Stages en entreprise · Djerba</p>
            <h2 className="text-4xl leading-none text-[#536044] md:text-5xl">Calendrier des stages 2027</h2>
            <p className="mt-3 font-serif text-xl text-[#b48b4a]">
              Passez de la formation en ligne à l&apos;expérience professionnelle sur le terrain !
            </p>
          </div>
          <p className="max-w-md text-sm leading-6 text-ink/60">
            ESSENTI&apos;ELLE organise chaque année 4 sessions de stages d&apos;immersion en entreprise, destinées aux stagiaires inscrites sur sa plateforme e-learning, toutes formations confondues.
          </p>
        </div>

        <p className="mb-10 max-w-3xl text-sm leading-7 text-ink/70 md:text-base">
          Ces séjours permettent de découvrir le fonctionnement d&apos;une entreprise, d&apos;observer les professionnels et de mettre en pratique les connaissances acquises durant la formation.
        </p>

        {/* Sessions */}
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sessions.map((s) => {
            const terminee = new Date(s.fin) < aujourdhui;
            return (
              <li
                key={s.saison}
                className={`flex flex-col border border-[#536044]/25 bg-[#fffdf8] p-6 ${terminee ? "opacity-60" : ""}`}
              >
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b48b4a]">{s.saison}</p>
                <p className="mt-4 font-serif text-5xl leading-none text-[#536044] tabular-nums">{s.jours}</p>
                <p className="mt-2 font-serif text-xl text-[#b48b4a]">{s.mois}</p>

                <div className="mt-6 flex items-center justify-between border-t border-[#536044]/25 pt-4">
                  <div className="border-l-2 border-[#b48b4a] pl-3">
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.14em] text-[#536044]">Places disponibles</span>
                    <span className="font-serif text-2xl font-bold leading-none text-[#536044]">{s.places}</span>
                  </div>
                  {terminee && (
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#536044]">Terminée</span>
                  )}
                </div>

                {!terminee && (
                  <a
                    href={whatsappLink(s)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center justify-center bg-[#536044] px-3 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#b48b4a]"
                  >
                    Réserver ma place <span className="ml-2 text-base">→</span>
                  </a>
                )}
              </li>
            );
          })}
        </ol>

        {/* Programme */}
        <div className="mt-16 grid gap-10 md:grid-cols-2">
          <div className="border border-[#536044]/25 bg-[#fffdf8] p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b48b4a]">Du lundi au jeudi</p>
            <h3 className="mt-2 text-3xl text-[#536044]">Immersion en entreprise</h3>
            <dl className="mt-6 space-y-5">
              {programmeSemaine.map((p) => (
                <div key={p.horaire} className="border-l-2 border-[#b48b4a] pl-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[#536044]">{p.horaire}</dt>
                  <dd className="mt-1 text-sm leading-6 text-ink/70">{p.texte}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-xs leading-5 text-ink/55">
              Les stages se déroulent au sein d&apos;entreprises et de structures partenaires, selon la spécialité de chaque participante.
            </p>
          </div>

          <div className="border border-[#536044] bg-[#536044] p-7 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e6c98f]">Vendredi</p>
            <h3 className="mt-2 text-3xl text-white">Journée de clôture offerte</h3>
            <ul className="mt-6 space-y-4 text-sm leading-6 text-white/80">
              {vendredi.map((v) => (
                <li key={v} className="flex gap-3">
                  <span className="text-[#e6c98f]">✦</span>
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Prise en charge / à charge / conditions */}
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          <article className="border border-[#536044]/25 bg-[#fffdf8] p-6">
            <h3 className="text-2xl text-[#536044]">Prestations prises en charge par ESSENTI&apos;ELLE</h3>
            <ul className="mt-5 space-y-3 text-sm leading-6 text-ink/70">
              {priseEnCharge.map((x) => (
                <li key={x} className="flex gap-3"><span className="text-[#b48b4a]">✦</span><span>{x}</span></li>
              ))}
            </ul>
          </article>

          <article className="border border-[#536044]/25 bg-[#fffdf8] p-6">
            <h3 className="text-2xl text-[#536044]">À la charge des stagiaires</h3>
            <ul className="mt-5 space-y-3 text-sm leading-6 text-ink/70">
              {aCharge.map((x) => (
                <li key={x} className="flex gap-3"><span className="text-[#b48b4a]">✦</span><span>{x}</span></li>
              ))}
            </ul>
          </article>

          <article className="border border-[#536044]/25 bg-[#fffdf8] p-6">
            <h3 className="text-2xl text-[#536044]">Conditions de participation</h3>
            <ul className="mt-5 space-y-3 text-sm leading-6 text-ink/70">
              {conditions.map((x) => (
                <li key={x} className="flex gap-3"><span className="text-[#b48b4a]">✦</span><span>{x}</span></li>
              ))}
            </ul>
          </article>
        </div>

        <div className="mt-8 border border-[#536044]/25 border-l-2 border-l-[#b48b4a] bg-[#fffdf8] p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b48b4a]">Destination</p>
          <h3 className="mt-2 text-2xl text-[#536044]">Djerba – Tunisie</h3>
          <p className="mt-3 text-sm leading-6 text-ink/70">
            Stages organisés auprès des entreprises et établissements partenaires d&apos;ESSENTI&apos;ELLE, selon les disponibilités et les domaines de formation.
          </p>
        </div>

        <p className="mt-8 text-xs leading-5 text-[#536044]">
          Places limitées à 12 stagiaires par session. Dates et affectations en entreprise sous réserve de confirmation.
        </p>

        <p className="mt-10 border-t border-[#b48b4a]/40 pt-6 text-center font-serif text-lg text-[#536044]">
          ESSENTI&apos;ELLE – De la formation à distance à l&apos;expérience professionnelle en entreprise.
        </p>
      </div>
    </section>
  );
}