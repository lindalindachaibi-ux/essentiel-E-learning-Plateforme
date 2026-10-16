// components/StageFrance.tsx
// Composant serveur (aucun hook) : à importer dans app/stage-france/page.tsx

type Session = {
  nom: string;
  depart: string;
  immersion: string;
  retour: string;
};

const sessions: Session[] = [
  { nom: "Hiver", depart: "17 janvier 2027", immersion: "18 au 21 janvier", retour: "22 janvier" },
  { nom: "Printemps", depart: "11 avril 2027", immersion: "12 au 15 avril", retour: "16 avril" },
  { nom: "Rentrée", depart: "19 septembre 2027", immersion: "20 au 23 septembre", retour: "24 septembre" },
  { nom: "Automne", depart: "14 novembre 2027", immersion: "15 au 18 novembre", retour: "19 novembre" },
];

const planning = [
  { jour: "Dimanche", programme: "Vol Tunis–Paris, arrivée et installation à l'hébergement" },
  { jour: "Lundi", programme: "Accueil, présentation de l'établissement et découverte des services" },
  { jour: "Mardi", programme: "Observation des pratiques et échanges avec les équipes" },
  { jour: "Mercredi", programme: "Ateliers pédagogiques autorisés et observation sous supervision" },
  { jour: "Jeudi", programme: "Approfondissement, évaluation et bilan avec le référent" },
  {
    jour: "Vendredi",
    programme:
      "Remise d'attestation ou certificat selon validation, activité découverte et restauration offertes, retour à Tunis",
  },
];

const compris = [
  "Billet d'avion aller-retour Tunis–Paris",
  "Hébergement 5 nuits",
  "Organisation de l'immersion",
  "Coordination pédagogique",
  "Attestation ou certificat selon conditions",
  "Activité découverte et restauration le vendredi",
];

const aCharge = [
  "Frais de visa et de centre de dépôt",
  "Passeport et documents",
  "Assurances obligatoires",
  "Repas hors journée de clôture",
  "Transports locaux et transferts",
  "Dépenses personnelles",
];

const processus = [
  "Sélection de 3 participantes maximum",
  "Recherche et confirmation d'une structure partenaire",
  "Définition des missions et de la convention",
  "Demande et obtention du visa adapté",
  "Confirmation du séjour et achat des billets",
  "Réalisation, suivi et évaluation de l'immersion",
];

function whatsappLink(session: Session) {
  const message = `Bonjour, je souhaite candidater au stage professionnel de santé en France, session ${session.nom} (immersion ${session.immersion}).`;
  return `https://wa.me/21623163109?text=${encodeURIComponent(message)}`;
}

export default function StageFrance() {
  return (
    <section
      id="stage-france"
      className="relative overflow-hidden border-y border-[#536044]/20 bg-[#f1eee5] px-5 py-20 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-6xl">
        {/* En-tête */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#b48b4a]/40 pb-6 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#b48b4a]">
              Pour les professionnelles de santé · Tunis – Paris
            </p>
            <h2 className="text-4xl leading-none text-[#536044] md:text-5xl">
              Stages professionnels de santé en France – 2027
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-ink/60">
            Programme prévisionnel, sous réserve de validation des partenaires et du cadre administratif.
          </p>
        </div>

        {/* Chiffres clés */}
        <div className="grid gap-5 sm:grid-cols-3">
          {[
            { valeur: "4", libelle: "séjours annuels" },
            { valeur: "3", libelle: "participantes maximum par séjour" },
            { valeur: "5", libelle: "nuitées" },
          ].map((c) => (
            <div key={c.libelle} className="border border-[#536044]/25 bg-[#fffdf8] p-6">
              <div className="border-l-2 border-[#b48b4a] pl-4">
                <p className="font-serif text-5xl leading-none text-[#536044]">{c.valeur}</p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#b48b4a]">{c.libelle}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Calendrier prévisionnel */}
        <h3 className="mt-16 text-3xl text-[#536044]">Calendrier prévisionnel</h3>
        <ol className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sessions.map((s) => (
            <li key={s.nom} className="flex flex-col border border-[#536044]/25 bg-[#fffdf8] p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b48b4a]">{s.nom}</p>
              <dl className="mt-5 space-y-4">
                <div className="border-l-2 border-[#b48b4a] pl-3">
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#536044]">Départ Tunis</dt>
                  <dd className="mt-1 font-serif text-lg leading-tight text-[#536044]">{s.depart}</dd>
                </div>
                <div className="border-l-2 border-[#b48b4a] pl-3">
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#536044]">
                    Immersion en établissement
                  </dt>
                  <dd className="mt-1 font-serif text-lg leading-tight text-[#536044]">{s.immersion}</dd>
                </div>
                <div className="border-l-2 border-[#b48b4a] pl-3">
                  <dt className="text-[9px] font-semibold uppercase tracking-[0.14em] text-[#536044]">Retour</dt>
                  <dd className="mt-1 font-serif text-lg leading-tight text-[#536044]">{s.retour}</dd>
                </div>
              </dl>
              <a
                href={whatsappLink(s)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center bg-[#536044] px-3 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#b48b4a]"
              >
                Candidater <span className="ml-2 text-base">→</span>
              </a>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs leading-5 text-ink/60">
          Dates proposées pour éviter autant que possible les périodes de forte demande ; les tarifs les moins chers ne sont pas garantis.
        </p>

        {/* Planning type */}
        <div className="mt-16 grid gap-10 md:grid-cols-[1.2fr_0.8fr]">
          <div className="border border-[#536044]/25 bg-[#fffdf8] p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b48b4a]">Du dimanche au vendredi</p>
            <h3 className="mt-2 text-3xl text-[#536044]">Planning type du séjour</h3>
            <dl className="mt-6 space-y-4">
              {planning.map((p) => (
                <div key={p.jour} className="grid gap-1 border-l-2 border-[#b48b4a] pl-4 sm:grid-cols-[110px_1fr] sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-[#536044]">{p.jour}</dt>
                  <dd className="text-sm leading-6 text-ink/70">{p.programme}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-xs leading-5 text-ink/55">
              Horaires indicatifs du lundi au jeudi : 9h–12h et 13h–17h (28 heures prévues), adaptés aux contraintes de l&apos;établissement.
            </p>
          </div>

          {/* Processus */}
          <div className="border border-[#536044] bg-[#536044] p-7 text-white">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#e6c98f]">Étape par étape</p>
            <h3 className="mt-2 text-3xl text-white">Processus opérationnel</h3>
            <ol className="mt-6 space-y-4 text-sm leading-6 text-white/80">
              {processus.map((etape, i) => (
                <li key={etape} className="flex gap-3">
                  <span className="font-serif text-xl leading-6 text-[#e6c98f]">{i + 1}.</span>
                  <span>{etape}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Conditions financières */}
        <h3 className="mt-16 text-3xl text-[#536044]">Conditions financières</h3>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <article className="border border-[#536044]/25 bg-[#fffdf8] p-6">
            <h4 className="text-2xl text-[#536044]">Compris dans l&apos;offre ESSENTI&apos;ELLE</h4>
            <ul className="mt-5 space-y-3 text-sm leading-6 text-ink/70">
              {compris.map((x) => (
                <li key={x} className="flex gap-3">
                  <span className="text-[#b48b4a]">✦</span>
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="border border-[#536044]/25 bg-[#fffdf8] p-6">
            <h4 className="text-2xl text-[#536044]">À la charge des participantes</h4>
            <ul className="mt-5 space-y-3 text-sm leading-6 text-ink/70">
              {aCharge.map((x) => (
                <li key={x} className="flex gap-3">
                  <span className="text-[#b48b4a]">✦</span>
                  <span>{x}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>

        {/* Conditions d'accès */}
        <div className="mt-8 border border-[#536044]/25 border-l-2 border-l-[#b48b4a] bg-[#fffdf8] p-7">
          <h3 className="text-2xl text-[#536044]">Conditions d&apos;accès et cadre réglementaire</h3>
          <p className="mt-3 max-w-4xl text-sm leading-7 text-ink/70">
            Réservé aux professionnelles de santé exerçant en Tunisie, sous réserve d&apos;adéquation du diplôme et du projet avec la structure partenaire. Dossier professionnel, convention adaptée, assurances et autorisations requises. Le visa ne donne pas automatiquement le droit de réaliser des actes de soins en France : l&apos;immersion pourra être limitée à l&apos;observation. Les activités ne commencent qu&apos;après validation du cadre légal et de l&apos;établissement.
          </p>
        </div>

        <p className="mt-10 border-t border-[#b48b4a]/40 pt-6 text-center font-serif text-lg text-[#536044]">
          ESSENTI&apos;ELLE – Formation &amp; Bien-Être International
        </p>
      </div>
    </section>
  );
}