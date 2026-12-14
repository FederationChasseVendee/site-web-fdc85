import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const index = new URL("../dist/pagefind/", import.meta.url);
const basePath = process.env.ASTRO_BASE_PATH?.replace(/^\/+|\/+$/g, "");
const baseUrl = basePath ? `/${basePath}/` : "/";
const pagefind = await import(new URL("pagefind.js", index));

globalThis.fetch = async (input) => {
  const url = new URL(input);
  assert.ok(url.href.startsWith(index.href), `Requête hors de l’index statique : ${url.href}`);
  return new Response(await readFile(url));
};
await pagefind.options({ basePath: index.href, baseUrl });

test("les dates de chasse renvoient d’abord au calendrier canonique", async () => {
  const { results } = await pagefind.search("dates de chasse");
  const first = await results[0].data();
  assert.equal(first.url, `${baseUrl}chasser-en-vendee/dates-de-chasse/`);
  assert.equal(first.meta.section, "La chasse en Vendée");
});

test("la recherche sans accents retrouve les pages en vigueur et identifie l’article archivé", async () => {
  const query = "securite decennale";
  const { results } = await pagefind.search(query);
  const { results: archives } = await pagefind.search(query, { filters: { status: "Archive" } });
  const archiveIds = new Set(archives.map(({ id }) => id));
  const current = await Promise.all(results.filter(({ id }) => !archiveIds.has(id)).slice(0, 3).map((hit) => hit.data()));
  assert.ok(current.some(({ url }) => url === `${baseUrl}formations/securite-decennale/`));
  const archived = await Promise.all(archives.map((hit) => hit.data()));
  assert.ok(archived.some(({ url, meta }) =>
    url === `${baseUrl}formation-securite-decennale/`
    && meta.status === "Archive"
    && meta.section === "Communication & actualités"));
});

test("la recherche DECLADOM retrouve le carrefour et exclut les anciennes pages", async () => {
  const { results } = await pagefind.search("DECLADOM");
  const urls = await Promise.all(results.map(async (hit) => (await hit.data()).url));
  assert.ok(urls.includes(`${baseUrl}mes-demarches/declarer-un-degat/`));
  assert.ok(!urls.includes(`${baseUrl}mes-demarches/declarer-un-degat/decladom/`));
  assert.ok(!urls.includes(`${baseUrl}chasser-en-vendee/decladom/`));
});
