import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("le conseil présente la carte puis le président et les quatre secteurs", async () => {
  const html = await readFile("dist/la-federation/conseil-administration/index.html", "utf8");
  const positions = [
    "carte-conseil.png",
    "David MARCHEGAY",
    'id="organization-secteur-1"',
    "Alain BOURASSEAU",
    'id="organization-secteur-2"',
    "Erick MAROLLEAU",
    'id="organization-secteur-3"',
    "Frédéric FEVRE",
    'id="organization-secteur-4"',
    "Florent BAUDON",
  ].map((text) => html.indexOf(text));
  assert.ok(positions.every((position) => position >= 0));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.equal((html.match(/David MARCHEGAY/g) ?? []).length, 1);
  for (const name of ["Jean-Paul LOUIS", "Hervé GRATON", "Olivier PERROCHEAU", "Jérôme RABILLARD", "Bruno COUTANSAIS", "Marc GUIBERT", "Fabian PILLET", "Marinette BROCHARD", "Paul ROUSSEAU", "Pierre-Clément GUINOT"]) {
    assert.ok(html.includes(name), name);
  }
  assert.ok(!html.includes("Alain LEBŒUF"));
});
