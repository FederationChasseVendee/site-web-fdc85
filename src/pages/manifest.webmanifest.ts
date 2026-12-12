import type { APIRoute } from "astro";
import site from "../content/site.json";

export const GET: APIRoute = () => Response.json({
  name: site.name,
  short_name: site.shortName,
  lang: "fr",
  start_url: "./",
  scope: "./",
  display: "standalone",
  theme_color: "#0f573e",
  background_color: "#ffffff",
  icons: [192, 512].map((size) => ({
    src: `assets/identite/logos/app-${size}.png`,
    sizes: `${size}x${size}`,
    type: "image/png",
  })),
}, { headers: { "Content-Type": "application/manifest+json" } });
