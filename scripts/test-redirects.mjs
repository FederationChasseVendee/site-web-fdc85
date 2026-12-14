import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const origin = "https://chasseur-vendeen.fr";
const sitemap = readFileSync("dist/sitemap.xml", "utf8");
const canonical = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname));
const rules = new Map();

for (const line of readFileSync("dist/_redirects", "utf8").split(/\r?\n/)) {
  if (!line || line.startsWith("#")) continue;
  const [source, target, status] = line.split(" ");
  assert.equal(status, "301", line);
  assert.ok(!rules.has(source), `Redirection en double : ${source}`);
  rules.set(source, target);
}

test("les redirections ne masquent aucune page canonique et ne forment pas de chaînes", () => {
  for (const [source, target] of rules) {
    const path = new URL(source, origin).pathname.replace(/\/?$/, "/");
    assert.ok(!canonical.has(path), `${source} masque une page canonique`);
    assert.equal(rules.get(source.endsWith("/") ? source.slice(0, -1) : `${source}/`), target);
    if (target.startsWith("/")) {
      const destination = new URL(target, origin).pathname;
      assert.ok(canonical.has(destination), `${source} mène à une page non publiée : ${target}`);
      assert.ok(!rules.has(destination), `${source} mène à une autre redirection : ${target}`);
    } else {
      assert.equal(new URL(target).protocol, "https:");
    }
  }
});

test("les favoris WordPress mènent au bon parcours, y compris les liens encodés et supprimés", () => {
  const root = [...canonical].reduce((shortest, path) => path.length < shortest.length ? path : shortest);
  const cases = [
    ["je-veux-devenir-chasseur/passer-son-permis/", `${root}mes-demarches/passer-mon-permis/`],
    ["je-veux-devenir-chasseur/chasser-accompagne/", `${root}mes-demarches/passer-mon-permis/#chasse-accompagnee`],
    ["permis-et-formations/chasse-accompagnee/", `${root}mes-demarches/passer-mon-permis/#chasse-accompagnee`],
    ["devenir-chasseur/chasse-accompagnee/", `${root}mes-demarches/passer-mon-permis/#chasse-accompagnee`],
    ["je-suis-chasseur/espace-adherent-retriever/", `${root}mes-demarches/mon-espace/`],
    ["connaitre-la-reglementation/la-gestion-cynegetique/les-biens-publics/", `${root}gestion-des-territoires/gerer-son-territoire/#terrains-publics`],
    ["connaitre-la-reglementation/decladom/", "https://decladom.fr/"],
    ["je-valide-mon-permis/", "https://validationpermischasser.chasseurdefrance.com/?federation=FDC_85"],
    ["%F0%9F%93%A2-securite-et-chasse-une-convention-renforcee-avec-la-gendarmerie/", `${root}securite-et-chasse-une-convention-renforcee-avec-la-gendarmerie/`],
    ["category/actualites/", `${root}actualites/`],
    ["telechargement/recettes/", root],
  ];
  for (const [source, destination] of cases) {
    assert.equal(rules.get(`${root}${source}`), destination, source);
  }
});

test("la chasse accompagnée figure dans la page du permis et le mémento retiré n’est pas publié", () => {
  const page = readFileSync("dist/mes-demarches/passer-mon-permis/index.html", "utf8");
  assert.match(page, /id="chasse-accompagnee"/);
  assert.match(page, /formation pratique élémentaire obligatoire/);
  assert.equal(existsSync("dist/assets/documents/reglementation/memento-reglementation-esod.pdf"), false);
});

test("les trois accès prioritaires précèdent le catalogue des formations", () => {
  const page = readFileSync("dist/formations/index.html", "utf8");
  assert.match(page, /id="securite-decennale"/);
  const tiles = [...page.matchAll(/<nav\b[^>]*aria-label="(?:Accès prioritaires|Choisir une formation)"[^>]*>(.*?)<\/nav>/gs)];
  assert.equal(tiles.length, 2);
  const destinations = ([, links]) => [...links.matchAll(/href="([^"]+)"/g)].map(([, url]) => url);
  const root = [...canonical].reduce((shortest, path) => path.length < shortest.length ? path : shortest);
  assert.deepEqual(destinations(tiles[0]), [
    `${root}formations/securite-decennale/`,
    `${root}mes-demarches/passer-mon-permis/#chasse-accompagnee`,
    `${root}mes-demarches/passer-mon-permis/`,
  ]);
  assert.deepEqual(destinations(tiles[1]), [
    "chasse-ecole", "chasse-a-l-arc", "piegeage", "garde-chasse-particulier", "hygiene-de-la-venaison",
    "corvides", "chasse-au-vol", "brevet-grand-gibier", "recherche-au-sang",
  ].map((slug) => `${root}formations/${slug}/`));
});

test("le carrefour Biodiversité et environnement propose quatre destinations publiques", () => {
  const page = readFileSync("dist/nature-et-biodiversite/index.html", "utf8");
  const nav = page.match(/<nav\b[^>]*aria-label="Dans la rubrique Biodiversité et environnement"[^>]*>(.*?)<\/nav>/s);
  assert.ok(nav);
  const links = [...nav[1].matchAll(/href="([^"]+)"/g)].map(([, url]) => url);
  const root = [...canonical].reduce((shortest, path) => path.length < shortest.length ? path : shortest);
  assert.deepEqual(links, ["agir-pour-environnement", "territoires", "grands-projets", "animations"]
    .map((slug) => `${root}nature-et-biodiversite/${slug}/`));
  assert.ok(links.every((url) => canonical.has(url)));
});

test("les cartes des carrefours et accès thématiques ont une image décorative sans perdre leurs liens", () => {
  for (const [file, label, count] of [
    ["dist/devenir-chasseur/index.html", "Dans la rubrique Devenir chasseur", 6],
    ["dist/ressources/index.html", "Dans la rubrique Toute la documentation", 5],
  ]) {
    const page = readFileSync(file, "utf8");
    const nav = page.match(new RegExp(`<nav\\b[^>]*aria-label="${label}"[^>]*>(.*?)</nav>`, "s"));
    assert.ok(nav, label);
    assert.equal([...nav[1].matchAll(/<a\b[^>]*href=/g)].length, count);
    const images = [...nav[1].matchAll(/<img\b[^>]*>/g)].map(([image]) => image);
    assert.equal(images.length, count);
    assert.ok(images.every((image) => /alt=""/.test(image) && /marais-de-bouin\.webp/.test(image)));
  }
});
