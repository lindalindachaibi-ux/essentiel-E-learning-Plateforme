"use client";

import { useState } from "react";
import Link from "next/link";

type PaymentFormProps = {
  formationTitre: string;
  montant: number | null;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
};

export default function PaymentForm({
  formationTitre,
  montant,
  prenom,
  nom,
  email,
  telephone,
}: PaymentFormProps) {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 border-t border-olive-200 pt-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-600">Vos coordonnées</p>
          <h3 className="mt-1 text-xl font-semibold text-olive-900">Confirmer avant le paiement</h3>
        </div>
        <span className="text-xs text-ink/55">Formation : {formationTitre}</span>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-semibold uppercase tracking-[0.1em] text-olive-700">
          Prénom
          <input
            required
            autoComplete="given-name"
            defaultValue={prenom}
            className="mt-2 w-full border border-olive-200 bg-white px-3 py-3 text-sm font-normal normal-case tracking-normal text-ink outline-none focus:border-gold-500"
          />
        </label>
        <label className="text-xs font-semibold uppercase tracking-[0.1em] text-olive-700">
          Nom
          <input
            required
            autoComplete="family-name"
            defaultValue={nom}
            className="mt-2 w-full border border-olive-200 bg-white px-3 py-3 text-sm font-normal normal-case tracking-normal text-ink outline-none focus:border-gold-500"
          />
        </label>
        <label className="text-xs font-semibold uppercase tracking-[0.1em] text-olive-700">
          Adresse e-mail
          <input
            required
            type="email"
            autoComplete="email"
            defaultValue={email}
            readOnly
            className="mt-2 w-full border border-olive-200 bg-beige-50 px-3 py-3 text-sm font-normal normal-case tracking-normal text-ink/65 outline-none"
          />
        </label>
        <label className="text-xs font-semibold uppercase tracking-[0.1em] text-olive-700">
          Téléphone
          <input
            required
            type="tel"
            autoComplete="tel"
            defaultValue={telephone}
            className="mt-2 w-full border border-olive-200 bg-white px-3 py-3 text-sm font-normal normal-case tracking-normal text-ink outline-none focus:border-gold-500"
          />
        </label>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4 border border-olive-200 bg-white px-4 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-olive-800">Paiement sécurisé</p>
          <p className="mt-1 text-sm text-ink/60">Carte bancaire via Konnect</p>
        </div>
        <span className="shrink-0 border border-gold-300 bg-gold-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-olive-800">À venir</span>
      </div>

      <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-ink/70">
        <input required type="checkbox" className="mt-1 h-4 w-4 accent-[#536044]" />
        <span>J’accepte les <Link href="/cgv" className="font-semibold text-olive-800 underline underline-offset-2">conditions générales de vente</Link>.</span>
      </label>

      {submitted && (
        <p role="status" className="mt-4 border border-gold-300 bg-gold-50 px-4 py-3 text-sm leading-6 text-olive-900">
          Vos coordonnées sont vérifiées. Le paiement Konnect sera disponible dès que son API sera connectée. Aucun paiement n’a été effectué.
        </p>
      )}

      <button
        type="submit"
        className="mt-6 w-full bg-olive-700 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-gold-600"
      >
        Vérifier mes coordonnées · {montant ?? "—"} DT
      </button>
      <p className="mt-3 text-center text-xs text-ink/50">Aucune donnée bancaire n’est demandée sur cette page.</p>
    </form>
  );
}