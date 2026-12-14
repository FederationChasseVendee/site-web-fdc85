const person = (name: string, role: string, portrait: string) => ({
  data: {
    name,
    role,
    portrait: { src: `/assets/photos/conseil/${portrait}.webp`, alt: "", decorative: true },
  },
});

export const president = person("David MARCHEGAY", "Président · Secteur 3 · Président de la commission Sécurité", "david-marchegay");

export const sectors = [
  {
    id: "secteur-1",
    title: "Secteur 1",
    members: [
      person("Alain BOURASSEAU", "Administrateur", "alain-bourasseau"),
      person("Jean-Paul LOUIS", "Administrateur", "jean-paul-louis"),
      person("Hervé GRATON", "2e vice-président · Président de la commission Migrateurs", "herve-graton"),
      person("Olivier PERROCHEAU", "1er vice-président · Président de la commission Grand Gibier", "olivier-perrocheau"),
    ],
  },
  {
    id: "secteur-2",
    title: "Secteur 2",
    members: [
      person("Erick MAROLLEAU", "Administrateur", "erick-marolleau"),
      person("Jérôme RABILLARD", "Trésorier · Président de la commission Prédateurs et Déprédateurs", "jerome-rabillard"),
      person("Bruno COUTANSAIS", "Président de la commission Communication", "bruno-coutansais"),
    ],
  },
  {
    id: "secteur-3",
    title: "Secteur 3",
    members: [
      person("Frédéric FEVRE", "Secrétaire général", "frederic-fevre"),
      person("Marc GUIBERT", "Trésorier adjoint", "marc-guibert"),
      person("Fabian PILLET", "Administrateur", "fabian-pillet"),
    ],
  },
  {
    id: "secteur-4",
    title: "Secteur 4",
    members: [
      person("Florent BAUDON", "Président de la commission Environnement", "florent-baudon"),
      person("Marinette BROCHARD", "Administratrice", "marinette-brochard"),
      person("Paul ROUSSEAU", "Administrateur", "paul-rousseau"),
      person("Pierre-Clément GUINOT", "Président de la commission Petit Gibier", "pierre-clement-guinot"),
    ],
  },
];
