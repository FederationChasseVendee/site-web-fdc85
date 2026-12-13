import type { APIRoute } from "astro";
import { getTemplateEntries, originalSlug } from "./content";
import { resolvePublicUrl } from "./routes.mjs";

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error("L’URL du site est requise pour générer les redirections.");
  const base = import.meta.env.BASE_URL;
  const lines = ["# Legacy routes with and without the trailing slash."];

  for (const item of (await getTemplateEntries()).sort((a, b) => a.slug.localeCompare(b.slug, "fr"))) {
    const original = originalSlug(item.entry.id);
    const destination = item.template === "redirect"
      ? item.entry.data.destination
      : original !== item.slug ? `${item.slug}/` : undefined;
    if (!destination) continue;

    const source = new URL(`${base}${original}`, site).pathname;
    const target = resolvePublicUrl(destination, base);
    lines.push(`${source} ${target} 301`, `${source}/ ${target} 301`);
  }

  return new Response(`${lines.join("\n")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
