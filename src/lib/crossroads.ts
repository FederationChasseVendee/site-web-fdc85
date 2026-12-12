import { getCollection, type CollectionEntry } from "astro:content";
import { normalizeSlug } from "./content";

function card(id: string, title: string, text: string) {
  return { title, text, url: `${normalizeSlug(id)}/` };
}

async function childCards(source: CollectionEntry<"crossroads">["data"]["childrenFrom"], slug: string) {
  switch (source) {
    case "articles":
      return (await getCollection("articles")).map(({ id, data }) => card(id, data.title, data.summary));
    case "species":
      return (await getCollection("species")).map(({ id, data }) => card(id, data.name, data.identification));
    case "trainings":
      return (await getCollection("trainings")).map(({ id, data }) => card(id, data.title, data.summary));
    case "indexes":
      return (await getCollection("indexes", ({ id }) => normalizeSlug(id).startsWith(`${slug}/`)))
        .map(({ id, data }) => card(id, data.title, data.intro));
    default:
      return [];
  }
}

export async function getCrossroadsCards({ data }: CollectionEntry<"crossroads">, slug: string) {
  const seen = new Set<string>();
  return [...data.cards, ...await childCards(data.childrenFrom, slug)].filter(({ url }) => {
    if (seen.has(url)) return false;
    seen.add(url);
    return true;
  });
}
