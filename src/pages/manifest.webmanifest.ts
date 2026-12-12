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
  icons: [
    { src: "assets/identite/logos/app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "assets/identite/logos/app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "assets/identite/logos/app-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
}, { headers: { "Content-Type": "application/manifest+json" } });
