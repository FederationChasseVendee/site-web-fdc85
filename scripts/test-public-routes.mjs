import assert from "node:assert/strict";
import test from "node:test";
import { canonicalSlug, procedures, resolvePublicUrl } from "../src/lib/routes.mjs";
import { rehypeLocalLinks } from "../src/lib/markdown-links.mjs";

test("les huit démarches restent explicites et ont une adresse unique", () => {
  assert.equal(procedures.length, 8);
  assert.equal(new Set(procedures.map(({ url }) => url)).size, 8);
  assert.deepEqual(procedures.map(({ title }) => title), [
    "Valider mon permis",     "Nos formations", "Passer mon permis", "Déclarer une perte",
    "Déclarer mes prélèvements", "Se connecter à mon espace", "Déclarer un dégât", "Déclarer une arme",
  ]);
  assert.equal(
    procedures.find(({ group }) => group === "space")?.url,
    "https://fdc85-2.retriever-ea.fr/html/Connexion.aspx",
  );
});

test("les liens migrés respectent la base, les ancres et les paramètres", () => {
  for (const base of ["/", "/preview/"]) {
    assert.equal(resolvePublicUrl("/permis-et-formations/piegeage/?source=menu#inscription", base), `${base}formations/piegeage/?source=menu#inscription`);
    assert.equal(resolvePublicUrl("/", base), base);
    assert.equal(resolvePublicUrl("/assets/documents/test.pdf", base), `${base}assets/documents/test.pdf`);
    assert.equal(resolvePublicUrl("#inscription", base), "#inscription");
    assert.equal(resolvePublicUrl("https://example.org/#inscription", base), "https://example.org/#inscription");
    assert.equal(resolvePublicUrl("/formations/?destination=https://example.org/#inscription", base), `${base}formations/?destination=https://example.org/#inscription`);
    const link = { href: "/permis-et-formations/passer-son-permis/" };
    const image = { src: "/assets/articles/photo.webp", alt: "Une photo" };
    const external = { src: "//example.org/logo.svg" };
    const tree = { children: [{ properties: link }, { children: [{ properties: image }, { properties: external }] }] };
    rehypeLocalLinks({ base })(tree);
    assert.equal(link.href, `${base}mes-demarches/passer-mon-permis/`);
    assert.deepEqual(image, { src: `${base}assets/articles/photo.webp`, alt: "Une photo" });
    assert.equal(external.src, "//example.org/logo.svg");
  }
});

test("les anciennes pages rejoignent une seule destination principale", () => {
  const cases = {
    "permis-et-formations": "devenir-chasseur",
    "permis-et-formations/passer-son-permis": "mes-demarches/passer-mon-permis",
    "permis-et-formations/devenir-chasseur": "devenir-chasseur/comprendre-le-parcours",
    "permis-et-formations/chasse-accompagnee": "devenir-chasseur/chasse-accompagnee",
    "permis-et-formations/formations": "formations",
    "permis-et-formations/piegeage": "formations/piegeage",
    "nature-et-territoires": "nature-et-biodiversite",
    "nature-et-territoires/faune/cerf": "nature-et-biodiversite/faune/cerf",
    "nature-et-territoires/chassadapt": "mes-demarches/declarer-mes-prelevements",
    "chasser-en-vendee/espace-adherent": "mes-demarches/mon-espace",
    "actualites/archives": "actualites/archives",
    "assets/documents/test.pdf": "assets/documents/test.pdf",
  };
  for (const [old, destination] of Object.entries(cases)) {
    assert.equal(canonicalSlug(old), destination);
    assert.equal(canonicalSlug(destination), destination, "Le routage doit être idempotent.");
  }
});

test("la démarche de validation vise directement le portail de la Vendée", () => {
  const validation = procedures.find(({ title }) => title === "Valider mon permis");
  assert.ok(validation);
  for (const base of ["/", "/preview/"]) {
    assert.equal(
      resolvePublicUrl(validation.url, base),
      "https://validationpermischasser.chasseurdefrance.com/?federation=FDC_85",
    );
  }
});
