"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AssetUploadField from "../../../../../../formateur/AssetUploadField";

type QuizOption = {
  id?: string;
  texte: string;
  est_correcte: boolean;
};

type QuizQuestion = {
  id?: string;
  enonce: string;
  type: "unique" | "multiple";
  explication: string;
  options: QuizOption[];
};

export type DiagramField = {
  id: string;
  libelle: string;
  reponse: string;
  x: number;
  y: number;
};

export type ExerciseStatement = {
  id: string;
  texte: string;
  reponse: string | string[] | number;
  options?: { id: string; texte: string }[];
};

type QuizDraft = {
  id?: string;
  titre: string;
  score_passage: number;
  questions: QuizQuestion[];
  exercice_image_url: string | null;
  exercice_champs: DiagramField[];
  exercice_type: "schema" | "affirmations" | "ordre" | "association" | "redaction" | "choix_multiple";
  exercice_consigne: string;
  exercice_items: ExerciseStatement[];
};

type QuizEditorProps = {
  coursId: string;
  moduleId: string;
  formationId: string;
  coursTitre: string;
  moduleTitre: string;
  initialQuiz: QuizDraft | null;
};

const EMPTY_QUESTION: QuizQuestion = {
  enonce: "",
  type: "unique",
  explication: "",
  options: [
    { texte: "", est_correcte: false },
    { texte: "", est_correcte: false },
  ],
};

const CELLULITE_TYPES = ["aqueuse", "adipeuse", "fibreuse", "mixte"] as const;

export default function QuizEditor({
  coursId,
  moduleId,
  formationId,
  coursTitre,
  moduleTitre,
  initialQuiz,
}: QuizEditorProps) {
  const router = useRouter();
  const [draft, setDraft] = useState<QuizDraft>(initialQuiz
    ? {
        ...initialQuiz,
        exercice_image_url: initialQuiz.exercice_image_url ?? "",
        exercice_champs: initialQuiz.exercice_champs ?? [],
        exercice_type: initialQuiz.exercice_type ?? "schema",
        exercice_consigne: initialQuiz.exercice_consigne ?? "",
        exercice_items: initialQuiz.exercice_items ?? [],
      }
    : {
        titre: `Quiz - ${moduleTitre}`,
        score_passage: 80,
        questions: [{ ...EMPTY_QUESTION, options: EMPTY_QUESTION.options.map((option) => ({ ...option })) }],
        exercice_image_url: "",
        exercice_champs: [],
        exercice_type: "schema",
        exercice_consigne: "",
        exercice_items: [],
      });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const inputClass = "mt-1 w-full border border-olive-200 bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-gold-500";
  const labelClass = "block text-xs font-semibold uppercase tracking-[0.12em] text-olive-700";

  function updateQuestion(index: number, changes: Partial<QuizQuestion>) {
    setDraft((current) => ({
      ...current,
      questions: current.questions.map((question, questionIndex) =>
        questionIndex === index ? { ...question, ...changes } : question
      ),
    }));
  }

  function updateDiagramField(index: number, changes: Partial<DiagramField>) {
    setDraft((current) => ({
      ...current,
      exercice_champs: current.exercice_champs.map((field, fieldIndex) =>
        fieldIndex === index ? { ...field, ...changes } : field
      ),
    }));
  }

  function updateExerciseStatement(index: number, changes: Partial<ExerciseStatement>) {
    setDraft((current) => ({
      ...current,
      exercice_items: current.exercice_items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...changes } : item
      ),
    }));
  }

  function updateExerciseChoice(index: number, choiceIndex: number, texte: string) {
    setDraft((current) => ({
      ...current,
      exercice_items: current.exercice_items.map((item, itemIndex) => itemIndex === index
        ? { ...item, options: (item.options ?? []).map((option, optionIndex) => optionIndex === choiceIndex ? { ...option, texte } : option) }
        : item),
    }));
  }

  function addExerciseChoice(index: number) {
    setDraft((current) => ({
      ...current,
      exercice_items: current.exercice_items.map((item, itemIndex) => itemIndex === index
        ? { ...item, options: [...(item.options ?? []), { id: crypto.randomUUID(), texte: "" }] }
        : item),
    }));
  }

  function removeExerciseChoice(index: number, choiceId: string) {
    setDraft((current) => ({
      ...current,
      exercice_items: current.exercice_items.map((item, itemIndex) => itemIndex === index
        ? {
            ...item,
            options: (item.options ?? []).filter((option) => option.id !== choiceId),
            reponse: Array.isArray(item.reponse) ? item.reponse.filter((id) => id !== choiceId) : [],
          }
        : item),
    }));
  }

  function toggleCorrectExerciseChoice(index: number, choiceId: string) {
    setDraft((current) => ({
      ...current,
      exercice_items: current.exercice_items.map((item, itemIndex) => {
        if (itemIndex !== index) return item;
        const correctIds = Array.isArray(item.reponse) ? item.reponse : [];
        return { ...item, reponse: correctIds.includes(choiceId) ? correctIds.filter((id) => id !== choiceId) : [...correctIds, choiceId] };
      }),
    }));
  }

  function addExerciseStatement() {
    setDraft((current) => ({
      ...current,
      exercice_items: [...current.exercice_items, {
        id: crypto.randomUUID(),
        texte: "",
        reponse: current.exercice_type === "choix_multiple"
          ? []
          : current.exercice_type === "redaction"
          ? ""
          : current.exercice_type === "ordre"
          ? current.exercice_items.length + 1
          : current.exercice_type === "association"
            ? CELLULITE_TYPES[current.exercice_items.length % CELLULITE_TYPES.length]
            : "correct",
      }],
    }));
  }

  function loadLymphaticExample() {
    setDraft((current) => ({
      ...current,
      exercice_type: "affirmations",
      exercice_consigne: "Pour chaque geste, indiquez s’il est correct ou à corriger.",
      exercice_items: [
        { id: crypto.randomUUID(), texte: "Pression légère", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "Rythme lent et régulier", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "Gestes dirigés vers les ganglions", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "Pression forte ou douloureuse", reponse: "a_corriger" },
        { id: crypto.randomUUID(), texte: "Ouverture ganglionnaire avant la zone", reponse: "correct" },
      ],
    }));
  }

  function loadNutritionMultipleChoiceExample() {
    const makeItem = (texte: string, choiceTexts: string[], correctIndexes: number[]): ExerciseStatement => {
      const options = choiceTexts.map((choiceText) => ({ id: crypto.randomUUID(), texte: choiceText }));
      return {
        id: crypto.randomUUID(),
        texte,
        options,
        reponse: correctIndexes.map((index) => options[index].id),
      };
    };

    setDraft((current) => ({
      ...current,
      exercice_type: "choix_multiple",
      exercice_image_url: null,
      exercice_champs: [],
      exercice_consigne: "MODULE 1 — BASES DE LA NUTRITION\nExercice 1 — Construire une assiette équilibrée\n\nSituation / consigne\nUne cliente prend habituellement au déjeuner : pain blanc, frites, soda et pâtisserie. À partir du contenu du module, transformez ce repas en un repas plus équilibré.\n\nTravail demandé — Cochez toutes les réponses qui conviennent.",
      exercice_items: [
        makeItem("Identifiez dans le repas initial les principales sources de glucides et de lipides.", ["Le pain blanc apporte principalement des glucides.", "Les frites apportent des glucides et des lipides.", "Le soda apporte des sucres.", "La pâtisserie peut apporter des glucides et des lipides.", "Le soda est une source importante de protéines."], [0, 1, 2, 3]),
        makeItem("Proposez une source de protéines de qualité.", ["Œufs", "Poisson", "Lentilles ou pois chiches", "Bonbons"], [0, 1, 2]),
        makeItem("Ajoutez des aliments apportant fibres, vitamines et minéraux.", ["Légumes", "Fruits", "Céréales complètes", "Soda"], [0, 1, 2]),
        makeItem("Remplacez la boisson par une option adaptée à l’hydratation.", ["Eau", "Eau infusée non sucrée", "Soda", "Boisson énergisante sucrée"], [0, 1]),
        makeItem("Composez une assiette finale équilibrée.", ["Ajouter une portion de légumes.", "Choisir une source de protéines de qualité.", "Remplacer le pain blanc par une céréale complète.", "Choisir de l’eau pour la boisson.", "Garder les frites et le soda comme base du repas.", "Prendre un fruit en dessert."], [0, 1, 2, 3, 5]),
      ],
    }));
  }

  function loadPostoperativeExample() {
    setDraft((current) => ({
      ...current,
      exercice_type: "affirmations",
      exercice_image_url: null,
      exercice_champs: [],
      exercice_consigne: "Cas : cliente après chirurgie esthétique avec gonflement, ecchymoses et sensibilité. Cochez les éléments à observer avant tout soin et identifiez les gestes inadaptés : CORRECT pour les éléments à observer ou les conduites adaptées, À CORRIGER pour les gestes à éviter.",
      exercice_items: [
        { id: crypto.randomUUID(), texte: "À observer : gonflement", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "À observer : ecchymoses", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "À observer : sensibilité", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "À observer : douleur", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "À observer : évolution des tissus", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "À respecter : recommandations médicales", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "Geste adapté : doux, progressif et non douloureux", reponse: "correct" },
        { id: crypto.randomUUID(), texte: "À éviter : pression excessive", reponse: "a_corriger" },
        { id: crypto.randomUUID(), texte: "À éviter : geste agressif", reponse: "a_corriger" },
        { id: crypto.randomUUID(), texte: "À éviter : travail sur une zone inquiétante", reponse: "a_corriger" },
      ],
    }));
  }

  function loadPostSurgeryProtocolExample() {
    setDraft((current) => ({
      ...current,
      exercice_type: "schema",
      exercice_image_url: "/exercices/protocole-post-chirurgie.svg",
      exercice_champs: [
        { id: "protocole-faire-1", libelle: "À FAIRE", reponse: "Lavage des mains", x: 26, y: 20.4 },
        { id: "protocole-faire-2", libelle: "À FAIRE", reponse: "Désinfection", x: 26, y: 34.9 },
        { id: "protocole-faire-3", libelle: "À FAIRE", reponse: "Observation des tissus et rougeurs", x: 26, y: 49.3 },
        { id: "protocole-faire-4", libelle: "À FAIRE", reponse: "Suivi de l’évolution", x: 26, y: 63.8 },
        { id: "protocole-faire-5", libelle: "À FAIRE", reponse: "Respect des recommandations médicales", x: 26, y: 78.2 },
        { id: "protocole-eviter-1", libelle: "À ÉVITER", reponse: "Pression agressive", x: 74, y: 27.5 },
        { id: "protocole-eviter-2", libelle: "À ÉVITER", reponse: "Geste douloureux", x: 74, y: 43.6 },
        { id: "protocole-eviter-3", libelle: "À ÉVITER", reponse: "Mouvement brusque", x: 74, y: 59.7 },
        { id: "protocole-eviter-4", libelle: "À ÉVITER", reponse: "Travail sur une zone inflammée", x: 74, y: 75.8 },
      ],
      exercice_consigne: "Classez les cartes dans les deux colonnes : À FAIRE / À ÉVITER.",
      exercice_items: [],
    }));
  }

  function loadWelcomeLoyaltyExample() {
    const qualitiesQuestionText = "Quelles sont deux qualités relationnelles indispensables ?";
    const hasOnlyBlankQuestion = draft.questions.length === 1
      && !draft.questions[0].enonce.trim()
      && draft.questions[0].options.every((option) => !option.texte.trim());
    setDraft((current) => {
      const existingQuestion = current.questions.find((question) => question.enonce === qualitiesQuestionText);
      const qualitiesQuestion: QuizQuestion = {
        id: existingQuestion?.id ?? (hasOnlyBlankQuestion ? current.questions[0].id : undefined),
        enonce: qualitiesQuestionText,
        type: "multiple",
        explication: "Le corrigé retient l’écoute, le respect, la bienveillance et le professionnalisme.",
        options: [
          { texte: "Écoute et respect", est_correcte: true },
          { texte: "Bienveillance et professionnalisme", est_correcte: true },
          { texte: "Précipitation et familiarité excessive", est_correcte: false },
          { texte: "Jugement et manque d’attention", est_correcte: false },
        ],
      };

      return {
        ...current,
        exercice_type: "schema",
        exercice_image_url: "/exercices/parcours-accueil-fidelisation.svg",
        exercice_champs: [
          { id: "accueil-1", libelle: "Étape 1", reponse: "Accueil professionnel", x: 26, y: 22 },
          { id: "accueil-2", libelle: "Étape 2", reponse: "Bilan esthétique personnalisé", x: 74, y: 22 },
          { id: "accueil-3", libelle: "Étape 3", reponse: "Définition des objectifs", x: 74, y: 50 },
          { id: "accueil-4", libelle: "Étape 4", reponse: "Conseils adaptés", x: 26, y: 50 },
          { id: "accueil-5", libelle: "Étape 5", reponse: "Suivi et motivation", x: 26, y: 78 },
          { id: "accueil-6", libelle: "Étape 6", reponse: "Fidélisation", x: 74, y: 78 },
        ],
        exercice_consigne: "Remettez dans l’ordre les étapes du parcours d’accueil et de fidélisation.",
        exercice_items: [],
        questions: existingQuestion
          ? current.questions.map((question) => question.enonce === qualitiesQuestionText ? qualitiesQuestion : question)
          : hasOnlyBlankQuestion ? [qualitiesQuestion] : [...current.questions, qualitiesQuestion],
      };
    });
  }

  function loadCelluliteCaseExample() {
    const previousCaseQuestionTexts = new Set([
      "Étude de cas : cliente de 35 ans, cellulite cuisses/fessiers, jambes lourdes, activité physique limitée, rétention d’eau et zones fibreuses. Quel type de cellulite est probable ?",
      "Quels sont les objectifs de la prise en charge ?",
      "Quelles trois techniques sont adaptées à ce profil ?",
      "Quelle fréquence de cure est indiquée dans le support ?",
    ]);
    setDraft((current) => ({
      ...current,
      exercice_type: "schema",
      exercice_image_url: "/exercices/etude-cas-cellulite-jambes-lourdes.svg",
      exercice_champs: [
        { id: "cas-cellulite-type", libelle: "Type probable", reponse: "Cellulite mixte (rétention + zones fibreuses)", x: 76, y: 46 },
        { id: "cas-cellulite-objectifs", libelle: "Objectifs", reponse: "Stimuler circulation, réduire rétention, améliorer tissus, raffermir", x: 76, y: 61 },
        { id: "cas-cellulite-techniques", libelle: "3 techniques", reponse: "Drainage lymphatique + palper-rouler adapté + massage remodelant", x: 76, y: 76 },
        { id: "cas-cellulite-frequence", libelle: "Fréquence", reponse: "1 à 3 séances/semaine, cure progressive sur plusieurs semaines", x: 76, y: 91 },
      ],
      exercice_consigne: "Étudiez le cas puis complétez les quatre champs avec le type probable, les objectifs, trois techniques et la fréquence de cure.",
      exercice_items: [],
      questions: current.questions.filter((question) => !previousCaseQuestionTexts.has(question.enonce)),
    }));
  }

  function loadDrainageOrderExample() {
    setDraft((current) => ({
      ...current,
      exercice_type: "ordre",
      exercice_image_url: null,
      exercice_champs: [],
      exercice_consigne: "Numérotez de 1 à 5 les étapes de la séance corps.",
      exercice_items: [
        { id: crypto.randomUUID(), texte: "Drainage des jambes", reponse: 2 },
        { id: crypto.randomUUID(), texte: "Ouverture ganglionnaire", reponse: 1 },
        { id: crypto.randomUUID(), texte: "Drainage du ventre", reponse: 3 },
        { id: crypto.randomUUID(), texte: "Drainage des bras", reponse: 4 },
        { id: crypto.randomUUID(), texte: "Drainage du dos", reponse: 5 },
      ],
    }));
  }

  function loadCelluliteAssociationExample() {
    setDraft((current) => ({
      ...current,
      exercice_type: "association",
      exercice_image_url: null,
      exercice_champs: [],
      exercice_consigne: "Associez les 4 profils aux types : aqueuse, adipeuse, fibreuse, mixte.",
      exercice_items: [
        { id: crypto.randomUUID(), texte: "A · Rétention d’eau / jambes lourdes", reponse: "aqueuse" },
        { id: crypto.randomUUID(), texte: "B · Amas graisseux souples", reponse: "adipeuse" },
        { id: crypto.randomUUID(), texte: "C · Tissus durs / parfois douloureux", reponse: "fibreuse" },
        { id: crypto.randomUUID(), texte: "D · Eau + graisse + fibrose", reponse: "mixte" },
      ],
    }));
  }

  function loadNutritionWritingExample() {
    setDraft((current) => ({
      ...current,
      exercice_type: "redaction",
      exercice_image_url: null,
      exercice_champs: [],
      exercice_consigne: "MODULE 1 — BASES DE LA NUTRITION\nExercice 1 — Construire une assiette équilibrée\n\nSituation / consigne\nUne cliente prend habituellement au déjeuner : pain blanc, frites, soda et pâtisserie. À partir du contenu du module, transformez ce repas en un repas plus équilibré.\n\nTravail demandé",
      exercice_items: [
        { id: crypto.randomUUID(), texte: "Identifiez dans le repas initial les principales sources de glucides et de lipides.", reponse: "" },
        { id: crypto.randomUUID(), texte: "Proposez une source de protéines de qualité.", reponse: "" },
        { id: crypto.randomUUID(), texte: "Ajoutez des aliments apportant fibres, vitamines et minéraux.", reponse: "" },
        { id: crypto.randomUUID(), texte: "Remplacez la boisson par une option adaptée à l’hydratation.", reponse: "" },
        { id: crypto.randomUUID(), texte: "Composez votre assiette finale et justifiez chaque modification.", reponse: "" },
      ],
    }));
  }

  function loadRemodelingCourseExample() {
    const zonesQuestionText = "Quelles zones peuvent être ciblées dans une cure remodelante ?";
    const zoneOptions = ["Ventre", "Taille", "Hanches", "Cuisses", "Fessiers", "Bras"];
    setDraft((current) => {
      const existingQuestion = current.questions.find((question) => question.enonce === zonesQuestionText);
      const hasOnlyBlankQuestion = current.questions.length === 1
        && !current.questions[0].enonce.trim()
        && current.questions[0].options.every((option) => !option.texte.trim());
      const zonesQuestion: QuizQuestion = {
        id: existingQuestion?.id ?? (hasOnlyBlankQuestion ? current.questions[0].id : undefined),
        enonce: zonesQuestionText,
        type: "multiple",
        explication: "Les zones possibles sont le ventre, la taille, les hanches, les cuisses, les fessiers et les bras.",
        options: zoneOptions.map((texte) => ({ texte, est_correcte: true })),
      };

      return {
        ...current,
        exercice_type: "schema",
        exercice_image_url: "/exercices/cure-remodelante.svg",
        exercice_champs: [
          { id: "remodelage-1", libelle: "Étape 1", reponse: "Échauffement des tissus", x: 27.2, y: 18 },
          { id: "remodelage-2", libelle: "Étape 2", reponse: "Drainage lymphatique", x: 72.8, y: 18 },
          { id: "remodelage-3", libelle: "Étape 3", reponse: "Travail remodelant", x: 27.2, y: 50 },
          { id: "remodelage-4", libelle: "Étape 4", reponse: "Raffermissement", x: 72.8, y: 50 },
          { id: "remodelage-5", libelle: "Étape 5", reponse: "Relaxation finale", x: 50, y: 82 },
        ],
        exercice_consigne: "Complétez le parcours en 5 étapes : préparation/échauffement, drainage, travail remodelant, raffermissement, relaxation finale.",
        exercice_items: [],
        questions: existingQuestion
          ? current.questions.map((question) => question.enonce === zonesQuestionText ? zonesQuestion : question)
          : hasOnlyBlankQuestion ? [zonesQuestion] : [...current.questions, zonesQuestion],
      };
    });
  }

  function loadFacialProtocolExample() {
    setDraft((current) => ({
      ...current,
      exercice_type: "schema",
      exercice_image_url: "/exercices/protocole-facial.svg",
      exercice_champs: [
        { id: "facial-front", libelle: "Front → ?", reponse: "Tempes", x: 50, y: 27 },
        { id: "facial-joues", libelle: "Joues → ?", reponse: "Zones latérales / ganglionnaires", x: 76, y: 49 },
        { id: "facial-menton", libelle: "Menton / contour bouche → ?", reponse: "Zones cervicales", x: 50, y: 72 },
        { id: "facial-yeux", libelle: "Zone la plus fragile → ?", reponse: "Contour des yeux : pression extrêmement légère", x: 24, y: 44 },
      ],
      exercice_consigne: "Sur le visage, associez chaque zone à sa direction de drainage. Identifiez aussi la zone qui nécessite une pression extrêmement légère.",
      exercice_items: [],
    }));
  }

  function addDiagramField(event: React.MouseEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = Math.round(((event.clientX - bounds.left) / bounds.width) * 1000) / 10;
    const y = Math.round(((event.clientY - bounds.top) / bounds.height) * 1000) / 10;
    setDraft((current) => ({
      ...current,
      exercice_champs: [...current.exercice_champs, {
        id: crypto.randomUUID(),
        libelle: `Champ ${current.exercice_champs.length + 1}`,
        reponse: "",
        x,
        y,
      }],
    }));
  }

  function updateOption(questionIndex: number, optionIndex: number, changes: Partial<QuizOption>) {
    const question = draft.questions[questionIndex];
    updateQuestion(questionIndex, {
      options: question.options.map((option, index) =>
        index === optionIndex ? { ...option, ...changes } : option
      ),
    });
  }

  function toggleCorrect(questionIndex: number, optionIndex: number) {
    const question = draft.questions[questionIndex];
    const options = question.options.map((option, index) => ({
      ...option,
      est_correcte: question.type === "unique" ? index === optionIndex : index === optionIndex ? !option.est_correcte : option.est_correcte,
    }));
    updateQuestion(questionIndex, { options });
  }

  function moveQuestion(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= draft.questions.length) return;
    const questions = [...draft.questions];
    [questions[index], questions[targetIndex]] = [questions[targetIndex], questions[index]];
    setDraft((current) => ({ ...current, questions }));
  }

  function duplicateQuestion(index: number) {
    const source = draft.questions[index];
    const duplicate = {
      ...source,
      id: undefined,
      options: source.options.map((option) => ({ ...option, id: undefined })),
    };
    setDraft((current) => ({
      ...current,
      questions: [...current.questions.slice(0, index + 1), duplicate, ...current.questions.slice(index + 1)],
    }));
    setSuccess(null);
  }

  function validate(): string | null {
    if (!draft.titre.trim()) return "Renseignez le titre du quiz.";
    if (!Number.isInteger(draft.score_passage) || draft.score_passage < 1 || draft.score_passage > 100) {
      return "Le score de passage doit être compris entre 1 et 100.";
    }
    if (draft.questions.length < 1) return "Ajoutez au moins une question au quiz.";
    if (draft.exercice_type === "schema") {
      if (draft.exercice_champs.length > 0 && !draft.exercice_image_url) return "Ajoutez une image au schéma.";
      for (const [index, field] of draft.exercice_champs.entries()) {
        if (!field.libelle.trim() || !field.reponse.trim()) return `Complétez le libellé et la réponse du champ ${index + 1}.`;
        if (field.x < 0 || field.x > 100 || field.y < 0 || field.y > 100) return `La position du champ ${index + 1} doit être comprise entre 0 et 100 %.`;
      }
    } else {
      if (!draft.exercice_consigne.trim()) return "Renseignez la consigne de l’exercice.";
      if (draft.exercice_items.length < 1) return "Ajoutez au moins une affirmation à l’exercice.";
      if (draft.exercice_items.some((item) => !item.texte.trim())) return "Complétez toutes les affirmations de l’exercice.";
      if (draft.exercice_type === "ordre") {
        const orderValues = draft.exercice_items.map((item) => item.reponse);
        if (orderValues.some((value) => typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > orderValues.length)
          || new Set(orderValues).size !== orderValues.length) {
          return "Attribuez une seule fois chaque numéro de 1 à la dernière étape.";
        }
      }
      if (draft.exercice_type === "association") {
        const answers = draft.exercice_items.map((item) => item.reponse);
        if (answers.length !== CELLULITE_TYPES.length
          || answers.some((answer) => !CELLULITE_TYPES.includes(answer as typeof CELLULITE_TYPES[number]))
          || new Set(answers).size !== CELLULITE_TYPES.length) {
          return "Associez les quatre profils à quatre types différents : aqueuse, adipeuse, fibreuse et mixte.";
        }
      }
    }

    for (const [index, question] of draft.questions.entries()) {
      const number = index + 1;
      if (!question.enonce.trim()) return `Renseignez l’énoncé de la question ${number}.`;
      if (!question.options.every((option) => option.texte.trim())) return `Complétez toutes les options de la question ${number}.`;
      if (question.options.length < 2) return `Ajoutez au moins deux options à la question ${number}.`;
      const correctCount = question.options.filter((option) => option.est_correcte).length;
      if (correctCount < 1) return `Cochez au moins une bonne réponse à la question ${number}.`;
      if (question.type === "unique" && correctCount !== 1) return `La question ${number} doit avoir une seule bonne réponse.`;
    }
    return null;
  }

  async function saveQuiz(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/cours/${coursId}/modules/${moduleId}/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(result.error || "Impossible d’enregistrer le quiz.");
        return;
      }
      setSuccess("Quiz enregistré.");
      router.refresh();
    } catch {
      setError("Une erreur est survenue. Vérifiez votre connexion puis réessayez.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteQuiz() {
    if (!draft.id || !window.confirm("Supprimer ce quiz et toutes ses questions ?")) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admin/cours/${coursId}/modules/${moduleId}/quiz`, { method: "DELETE" });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(result.error || "Impossible de supprimer le quiz.");
        return;
      }
      router.push(`/admin/formations/${formationId}`);
      router.refresh();
    } catch {
      setError("Une erreur est survenue pendant la suppression.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-beige-100 px-5 py-8 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href={`/admin/formations/${formationId}`} className="text-xs font-semibold uppercase tracking-[0.14em] text-olive-700 hover:text-gold-600">
          ← Retour au cours
        </Link>
        <header className="mt-6 border-b border-olive-200 pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600">{coursTitre} · {moduleTitre}</p>
          <h1 className="mt-2 text-4xl text-olive-800">{draft.id ? "Modifier le quiz" : "Créer le quiz du module"}</h1>
        </header>

        {error && <p role="alert" className="mt-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {success && <p role="status" className="mt-5 border border-olive-200 bg-white px-4 py-3 text-sm text-olive-800">{success}</p>}

        <form onSubmit={saveQuiz} className="mt-7">
          <section className="grid gap-4 border border-olive-200 bg-white/80 p-5 md:grid-cols-[1fr_180px] md:p-6">
            <label className={labelClass}>Titre du quiz
              <input required value={draft.titre} onChange={(event) => setDraft({ ...draft, titre: event.target.value })} className={inputClass} />
            </label>
            <label className={labelClass}>Score de passage (%)
              <input type="number" min="1" max="100" step="1" required value={draft.score_passage} onChange={(event) => setDraft({ ...draft, score_passage: Number(event.target.value) })} className={inputClass} />
            </label>
          </section>

          <section className="mt-5 border border-olive-200 bg-white/80 p-5 md:p-6">
            <div className="grid gap-4 border-b border-olive-100 pb-4 md:grid-cols-[1fr_250px] md:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-600">Exercice pédagogique</p>
                <h2 className="mt-1 text-xl text-olive-800">Format et contenu de l’exercice</h2>
              </div>
              <label className={labelClass}>Type d’exercice
                <select value={draft.exercice_type} onChange={(event) => setDraft((current) => ({ ...current, exercice_type: event.target.value as QuizDraft["exercice_type"] }))} className={inputClass}>
                  <option value="schema">Schéma à compléter</option>
                  <option value="affirmations">Correct / À corriger</option>
                  <option value="ordre">Remettre dans l’ordre</option>
                  <option value="association">Associer des profils</option>
                  <option value="redaction">Réponses rédigées</option>
                  <option value="choix_multiple">Choix multiples</option>
                </select>
              </label>
            </div>
            {draft.exercice_type === "schema" ? <>
            {moduleTitre.toLowerCase().includes("remodelage") && <button type="button" onClick={loadRemodelingCourseExample} className="mt-4 border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger le schéma de la cure remodelante</button>}
            {moduleTitre.toLowerCase().includes("protocoles post-chirurgie") && <button type="button" onClick={loadPostSurgeryProtocolExample} className="mt-4 border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger le classement À FAIRE / À ÉVITER</button>}
            {moduleTitre.toLowerCase().includes("bien-être") && <button type="button" onClick={loadWelcomeLoyaltyExample} className="mt-4 border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger le parcours d’accueil et fidélisation</button>}
            {(moduleTitre.toLowerCase().includes("facial") || moduleTitre.toLowerCase().includes("visage")) && <button type="button" onClick={loadFacialProtocolExample} className="mt-4 border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger le protocole facial</button>}
            {moduleTitre.toLowerCase().includes("pratique professionnelle") && <button type="button" onClick={loadCelluliteCaseExample} className="mt-4 border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger l’étude de cas cellulite en exercice</button>}
            <div className="mt-4">
              <AssetUploadField
                label="Image du schéma sans réponses"
                folder={`quiz-schema/${moduleId}`}
                accept="image/jpeg,image/png,image/webp,image/gif"
                kind="image"
                value={draft.exercice_image_url ?? ""}
                onChange={(url) => setDraft((current) => ({ ...current, exercice_image_url: url }))}
              />
            </div>
            {draft.exercice_image_url && (
              <>
                <p className="mt-4 text-xs leading-5 text-ink/60">Cliquez sur l’image à l’emplacement de chaque réponse pour placer un champ.</p>
                <div onClick={addDiagramField} className="relative mt-2 inline-block max-w-full cursor-crosshair">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={draft.exercice_image_url} alt="Aperçu du schéma" className="block max-h-[500px] max-w-full object-contain" />
                  {draft.exercice_champs.map((field, index) => (
                    <span key={field.id} style={{ left: `${field.x}%`, top: `${field.y}%` }} className="pointer-events-none absolute flex h-7 min-w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-2 border-white bg-olive-700 px-1 text-xs font-bold text-white shadow">
                      {index + 1}
                    </span>
                  ))}
                </div>
                {draft.exercice_champs.length > 0 && (
                  <div className="mt-5 space-y-3">
                    {draft.exercice_champs.map((field, index) => (
                      <fieldset key={field.id} className="grid gap-3 border border-olive-100 bg-[#fffdf8] p-3 md:grid-cols-[1fr_1fr_100px_100px_auto] md:items-end">
                        <legend className="px-1 text-xs font-semibold text-olive-800">Champ {index + 1}</legend>
                        <label className={labelClass}>Libellé
                          <input required value={field.libelle} onChange={(event) => updateDiagramField(index, { libelle: event.target.value })} className={inputClass} />
                        </label>
                        <label className={labelClass}>Réponse correcte
                          <input required value={field.reponse} onChange={(event) => updateDiagramField(index, { reponse: event.target.value })} className={inputClass} />
                        </label>
                        <label className={labelClass}>X (%)
                          <input type="number" min="0" max="100" step="0.1" value={field.x} onChange={(event) => updateDiagramField(index, { x: Number(event.target.value) })} className={inputClass} />
                        </label>
                        <label className={labelClass}>Y (%)
                          <input type="number" min="0" max="100" step="0.1" value={field.y} onChange={(event) => updateDiagramField(index, { y: Number(event.target.value) })} className={inputClass} />
                        </label>
                        <button type="button" onClick={() => setDraft((current) => ({ ...current, exercice_champs: current.exercice_champs.filter((_, fieldIndex) => fieldIndex !== index) }))} aria-label={`Supprimer le champ ${index + 1}`} className="px-2 py-2 text-xs font-semibold text-red-700">Supprimer</button>
                      </fieldset>
                    ))}
                  </div>
                )}
              </>
            )}
            </> : (
              <div className="mt-4">
                <label className={labelClass}>Consigne
                  <textarea rows={2} value={draft.exercice_consigne} onChange={(event) => setDraft((current) => ({ ...current, exercice_consigne: event.target.value }))} className={inputClass} />
                </label>
                <div className="mt-4 flex flex-wrap gap-2">
                  {draft.exercice_type === "redaction" && <button type="button" onClick={loadNutritionWritingExample} className="border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger l’exercice « assiette équilibrée »</button>}
                  {draft.exercice_type === "choix_multiple" && <button type="button" onClick={loadNutritionMultipleChoiceExample} className="border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger l’exercice « assiette équilibrée »</button>}
                  <button type="button" onClick={addExerciseStatement} className="border border-olive-700 px-3 py-2 text-xs font-semibold text-olive-700 hover:bg-olive-50">+ Ajouter {draft.exercice_type === "ordre" ? "une étape" : draft.exercice_type === "association" ? "un profil" : draft.exercice_type === "redaction" || draft.exercice_type === "choix_multiple" ? "une question" : "une affirmation"}</button>
                  {draft.exercice_type === "affirmations" && (moduleTitre.toLowerCase().includes("post-op")
                    ? <button type="button" onClick={loadPostoperativeExample} className="border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger le cas post-opératoire</button>
                    : <button type="button" onClick={loadLymphaticExample} className="border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger l’exemple du drainage lymphatique</button>)}
                  {draft.exercice_type === "ordre" && <button type="button" onClick={loadDrainageOrderExample} className="border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger l’exercice du drainage corps</button>}
                  {draft.exercice_type === "association" && <button type="button" onClick={loadCelluliteAssociationExample} className="border border-gold-500 px-3 py-2 text-xs font-semibold text-olive-800 hover:bg-gold-50">Charger les profils de cellulite</button>}
                </div>
                <div className="mt-4 space-y-3">
                  {draft.exercice_items.map((item, index) => (
                    <div key={item.id} className={`grid gap-3 border border-olive-100 bg-[#fffdf8] p-3 ${draft.exercice_type === "choix_multiple" ? "md:grid-cols-[minmax(0,1fr)_auto]" : "md:grid-cols-[minmax(0,1fr)_180px_auto]"} md:items-end`}>
                      <label className={labelClass}>{draft.exercice_type === "ordre" ? `Étape ${index + 1}` : draft.exercice_type === "association" ? `Profil ${index + 1}` : draft.exercice_type === "redaction" || draft.exercice_type === "choix_multiple" ? `Question ${index + 1}` : `Affirmation ${index + 1}`}
                        {draft.exercice_type === "redaction"
                          ? <textarea rows={2} value={item.texte} onChange={(event) => updateExerciseStatement(index, { texte: event.target.value })} className={inputClass} />
                          : <input value={item.texte} onChange={(event) => updateExerciseStatement(index, { texte: event.target.value })} className={inputClass} />}
                      </label>
                      {draft.exercice_type === "redaction" || draft.exercice_type === "choix_multiple" ? null : draft.exercice_type === "ordre" ? <label className={labelClass}>Numéro attendu
                        <input type="number" min="1" max={draft.exercice_items.length} step="1" value={typeof item.reponse === "number" ? item.reponse : ""} onChange={(event) => updateExerciseStatement(index, { reponse: Number(event.target.value) })} className={inputClass} />
                      </label> : draft.exercice_type === "association" ? <label className={labelClass}>Type attendu
                        <select value={typeof item.reponse === "string" ? item.reponse : ""} onChange={(event) => updateExerciseStatement(index, { reponse: event.target.value as ExerciseStatement["reponse"] })} className={inputClass}>
                          <option value="">Choisir un type</option>
                          <option value="aqueuse">Cellulite aqueuse</option>
                          <option value="adipeuse">Cellulite adipeuse</option>
                          <option value="fibreuse">Cellulite fibreuse</option>
                          <option value="mixte">Cellulite mixte</option>
                        </select>
                      </label> : <label className={labelClass}>Réponse attendue
                        <select value={item.reponse} onChange={(event) => updateExerciseStatement(index, { reponse: event.target.value as ExerciseStatement["reponse"] })} className={inputClass}>
                          <option value="correct">CORRECT</option>
                          <option value="a_corriger">À CORRIGER</option>
                        </select>
                      </label>}
                      <button type="button" onClick={() => setDraft((current) => ({ ...current, exercice_items: current.exercice_items.filter((_, itemIndex) => itemIndex !== index) }))} aria-label={`Supprimer l’affirmation ${index + 1}`} className="px-2 py-2 text-xs font-semibold text-red-700">Supprimer</button>
                      {draft.exercice_type === "choix_multiple" && (
                        <div className="md:col-span-2">
                          <p className={`${labelClass} mb-2`}>Propositions, cochez les réponses correctes</p>
                          <div className="space-y-2">
                            {(item.options ?? []).map((option, choiceIndex) => (
                              <div key={option.id} className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  aria-label={`Marquer comme bonne réponse : ${option.texte || `proposition ${choiceIndex + 1}`}`}
                                  checked={Array.isArray(item.reponse) && item.reponse.includes(option.id)}
                                  onChange={() => toggleCorrectExerciseChoice(index, option.id)}
                                  className="accent-[#536044]"
                                />
                                <input
                                  value={option.texte}
                                  onChange={(event) => updateExerciseChoice(index, choiceIndex, event.target.value)}
                                  aria-label={`Texte de la proposition ${choiceIndex + 1}`}
                                  className={inputClass}
                                />
                                <button type="button" onClick={() => removeExerciseChoice(index, option.id)} aria-label={`Supprimer la proposition ${choiceIndex + 1}`} className="px-2 py-2 text-xs font-semibold text-red-700">Supprimer</button>
                              </div>
                            ))}
                          </div>
                          <button type="button" onClick={() => addExerciseChoice(index)} className="mt-2 border border-olive-700 px-3 py-2 text-xs font-semibold text-olive-700 hover:bg-olive-50">+ Ajouter une proposition</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-b border-olive-200 pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-600">Contenu du quiz</p>
              <h2 className="mt-1 text-2xl text-olive-800">{draft.questions.length} question{draft.questions.length > 1 ? "s" : ""}</h2>
            </div>
            <button type="button" onClick={() => setDraft((current) => ({ ...current, questions: [...current.questions, { ...EMPTY_QUESTION, options: EMPTY_QUESTION.options.map((option) => ({ ...option })) }] }))} className="border border-olive-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-olive-700 hover:bg-olive-50">
              + Ajouter une question
            </button>
          </div>

          <div className="mt-5 space-y-5">
            {draft.questions.map((question, questionIndex) => (
              <fieldset key={question.id ?? `question-${questionIndex}`} className="border border-olive-200 bg-white/80 p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-olive-100 pb-4">
                  <legend className="text-xl text-olive-800">Question {questionIndex + 1}</legend>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={questionIndex === 0} onClick={() => moveQuestion(questionIndex, -1)} aria-label="Monter la question" title="Monter" className="border border-olive-200 px-3 py-2 text-sm text-olive-700 disabled:opacity-40">↑</button>
                    <button type="button" disabled={questionIndex === draft.questions.length - 1} onClick={() => moveQuestion(questionIndex, 1)} aria-label="Descendre la question" title="Descendre" className="border border-olive-200 px-3 py-2 text-sm text-olive-700 disabled:opacity-40">↓</button>
                    <button type="button" onClick={() => duplicateQuestion(questionIndex)} className="border border-olive-200 px-3 py-2 text-xs font-semibold text-olive-700 hover:bg-olive-50">Dupliquer la question</button>
                    <button type="button" disabled={draft.questions.length === 1} onClick={() => setDraft((current) => ({ ...current, questions: current.questions.filter((_, index) => index !== questionIndex) }))} className="border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 disabled:opacity-40">Supprimer</button>
                  </div>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <label className={`${labelClass} md:col-span-2`}>Énoncé
                    <textarea rows={3} required value={question.enonce} onChange={(event) => updateQuestion(questionIndex, { enonce: event.target.value })} className={inputClass} />
                  </label>
                  <label className={labelClass}>Type de réponse
                    <select value={question.type} onChange={(event) => updateQuestion(questionIndex, { type: event.target.value as QuizQuestion["type"], options: question.type === "unique" ? question.options : question.options.map((option, index) => ({ ...option, est_correcte: index === question.options.findIndex((item) => item.est_correcte) })) })} className={inputClass}>
                      <option value="unique">Choix unique</option>
                      <option value="multiple">Choix multiple</option>
                    </select>
                  </label>
                  <label className={labelClass}>Explication (facultative)
                    <input value={question.explication} onChange={(event) => updateQuestion(questionIndex, { explication: event.target.value })} className={inputClass} />
                  </label>
                </div>

                <div className="mt-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-olive-800">Réponses proposées</h3>
                    <button type="button" onClick={() => updateQuestion(questionIndex, { options: [...question.options, { texte: "", est_correcte: false }] })} className="text-xs font-semibold text-olive-700 hover:text-gold-600">+ Ajouter une réponse</button>
                  </div>
                  <div className="mt-3 space-y-2">
                    {question.options.map((option, optionIndex) => (
                      <div key={option.id ?? `option-${questionIndex}-${optionIndex}`} className="flex flex-wrap items-center gap-3 border border-olive-100 bg-[#fffdf8] p-3">
                        <label className="flex shrink-0 items-center gap-2 text-xs text-olive-700">
                          <input type={question.type === "unique" ? "radio" : "checkbox"} name={`correct-${questionIndex}`} checked={option.est_correcte} onChange={() => toggleCorrect(questionIndex, optionIndex)} className="h-4 w-4 accent-[#536044]" />
                          Bonne réponse
                        </label>
                        <input aria-label={`Texte de la réponse ${optionIndex + 1}`} required value={option.texte} onChange={(event) => updateOption(questionIndex, optionIndex, { texte: event.target.value })} className="min-w-[180px] flex-1 border border-olive-200 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-gold-500" />
                        <button type="button" disabled={question.options.length <= 2} onClick={() => updateQuestion(questionIndex, { options: question.options.filter((_, index) => index !== optionIndex) })} aria-label={`Supprimer la réponse ${optionIndex + 1}`} className="px-2 text-sm text-red-700 disabled:opacity-40">Supprimer</button>
                      </div>
                    ))}
                  </div>
                </div>
              </fieldset>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap gap-3 border-t border-olive-200 pt-5">
            <button type="submit" disabled={busy} className="bg-olive-700 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-gold-600 disabled:opacity-50">{busy ? "Enregistrement..." : "Enregistrer"}</button>
            {draft.id && <button type="button" disabled={busy} onClick={deleteQuiz} className="border border-red-200 px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-red-700 hover:bg-red-50 disabled:opacity-50">Supprimer le quiz</button>}
            <Link href={`/admin/formations/${formationId}`} className="border border-olive-300 px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-olive-700 hover:bg-olive-50">Annuler</Link>
          </div>
        </form>
      </div>
    </main>
  );
}