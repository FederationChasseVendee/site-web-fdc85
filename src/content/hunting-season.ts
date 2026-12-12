interface HuntingPeriod {
  opening: string;
  closing: string;
  note?: string;
  source?: { href: string; label: string };
}

interface HuntingSeason {
  label: string;
  general: HuntingPeriod;
  species: { label: string; periods: HuntingPeriod[] }[];
  methods: { label: string; periods: HuntingPeriod[] }[];
  decree: string;
  officialPage: string;
}

export const huntingSeason: HuntingSeason = {
  label: "2026–2027",
  general: {
    opening: "2026-09-20",
    closing: "2027-02-28",
    note: "Pour la chasse à tir du petit gibier sédentaire : à partir de 8 h du 20 au 30 septembre, puis de 9 h à compter du 1er octobre.",
  },
  species: [
    {
      label: "Blaireau",
      periods: [{ opening: "2026-09-20", closing: "2027-01-15", note: "Chasse à tir. La période complémentaire de vénerie sous terre fait l’objet d’un arrêté distinct." }],
    },
    {
      label: "Canard colvert",
      periods: [{ opening: "2026-09-21", closing: "2027-01-31", note: "Pour l’ouverture anticipée jusqu’au 20 septembre inclus, voir l’annexe 2 et les arrêtés ministériels." }],
    },
    {
      label: "Cerf élaphe",
      periods: [{ opening: "2026-09-15", closing: "2027-02-28", note: "Soumis à un plan de chasse." }],
    },
    {
      label: "Chevreuil",
      periods: [
        { opening: "2026-06-01", closing: "2026-09-19", note: "Ouverture anticipée réservée au brocard, avec plan de chasse et autorisation préfectorale individuelle." },
        { opening: "2026-09-20", closing: "2027-02-28", note: "Soumis à un plan de chasse." },
      ],
    },
    {
      label: "Daim",
      periods: [
        { opening: "2026-06-01", closing: "2026-09-19", note: "Ouverture anticipée avec plan de chasse et autorisation préfectorale individuelle." },
        { opening: "2026-09-20", closing: "2027-02-28", note: "Soumis à un plan de chasse." },
      ],
    },
    {
      label: "Faisan",
      periods: [{ opening: "2026-09-20", closing: "2027-01-10", note: "Tir de la poule faisane interdit dans certaines communes (voir l’arrêté)." }],
    },
    {
      label: "Fuligule milouin",
      periods: [{
        opening: "2026-10-01",
        closing: "2027-01-31",
        note: "Fermeture anticipée dès que le quota national de 5 000 oiseaux est atteint. Vérifiez l’état du quota dans ChassAdapt avant toute sortie ; déclaration immédiate des prélèvements dans l’application.",
        source: { href: "https://www.legifrance.gouv.fr/loda/id/JORFTEXT000054888321", label: "Lire l’arrêté du 31 août 2026" },
      }],
    },
    {
      label: "Lapin de garenne",
      periods: [{ opening: "2026-09-20", closing: "2027-01-10" }],
    },
    {
      label: "Lièvre",
      periods: [{
        opening: "2026-10-11",
        closing: "2026-12-06",
        note: "Soumis à un plan de chasse. L’arrêté modificatif du 28 octobre 2026 a fermé la chasse dans 33 communes du Sud Vendée avant la fermeture départementale.",
        source: { href: "https://www.laiguillonlapresquile.fr/wp-content/uploads/2026/10/AP26-DDTM85-675-lievres.pdf", label: "Lire l’arrêté modificatif et la liste des communes (PDF)" },
      }],
    },
    {
      label: "Perdrix rouge et grise",
      periods: [{ opening: "2026-09-20", closing: "2026-12-06", note: "Sur l’île de Noirmoutier, seuls quatre dimanches sont prévus par le plan de gestion : 27 septembre, 11 et 25 octobre, et 8 novembre." }],
    },
    {
      label: "Renard",
      periods: [
        { opening: "2026-06-01", closing: "2026-09-19", note: "Ouverture anticipée pour les titulaires d’une autorisation préfectorale individuelle de chasse du chevreuil ou du sanglier, dans les conditions de l’arrêté." },
        { opening: "2026-09-20", closing: "2027-02-28" },
      ],
    },
    {
      label: "Sanglier",
      periods: [
        { opening: "2026-06-01", closing: "2026-08-14", note: "Plan de chasse et autorisation préfectorale préalable. Déclaration obligatoire pour les battues." },
        { opening: "2026-08-15", closing: "2026-09-19", note: "Plan de chasse. Déclaration obligatoire pour les battues." },
        { opening: "2026-09-20", closing: "2027-03-31", note: "Sous la responsabilité du bénéficiaire du plan de chasse." },
        { opening: "2027-04-01", closing: "2027-05-31", note: "Protection des semis uniquement, après autorisation préfectorale." },
      ],
    },
  ],
  methods: [
    { label: "Chasse à courre", periods: [{ opening: "2026-09-15", closing: "2027-03-31" }] },
    { label: "Chasse au vol", periods: [{ opening: "2026-09-20", closing: "2027-02-28" }] },
    { label: "Vénerie sous terre", periods: [{ opening: "2026-09-15", closing: "2027-01-15", note: "Pour la période complémentaire concernant le blaireau, voir l’arrêté distinct." }] },
  ],
  decree: "https://www.vendee.gouv.fr/contenu/telechargement/36605/232171/file/AP_26-DDTM85-261_ChasseOuvertureCloture26-27SIGNE.pdf",
  officialPage: "https://www.vendee.gouv.fr/Actions-de-l-Etat/Environnement/Eau-et-Nature/Biodiversite/Chasse/Campagne-de-chasse-2026-2027",
};
