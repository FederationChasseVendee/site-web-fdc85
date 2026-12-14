import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const page = (path) => readFileSync(`dist/${path}/index.html`, "utf8");

test("les ressources affichent la taille connue après le titre sans étiquette de format", () => {
  const html = page("ressources/reglementation");
  assert.match(html, /Arrêté national ESOD 2026-2029 \(261 Ko\)/);
  assert.match(html, /Dates de chasse en Vendée/);
  assert.match(html, /\/chasser-en-vendee\/dates-de-chasse\//);
  assert.doesNotMatch(html, />\s*Page web\s*</);
  assert.doesNotMatch(html, />\s*PDF\s*[·<]/);
});

test("les avertissements restent visibles dans les listes documentaires", () => {
  const forms = page("ressources/formulaires-et-imprimes");
  const tutorials = page("ressources/tutoriels");
  assert.match(forms, /Ancien modèle conservé dans les ressources/);
  assert.match(forms, /portail officiel de l’OFB/);
  assert.match(tutorials, /Guide daté de janvier 2024/);
});
