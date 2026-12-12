import { defineConfig } from "astro/config";
import { unified } from "@astrojs/markdown-remark";
import rehypeRaw from "rehype-raw";
import { rehypeLocalLinks } from "./src/lib/markdown-links.mjs";

const site = process.env.ASTRO_SITE ?? "https://fdc85.maury.app";
const base = process.env.ASTRO_BASE_PATH ?? "/";

export default defineConfig({
  site,
  base,
  output: "static",
  trailingSlash: "always",
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeRaw, [rehypeLocalLinks, { base }]],
    }),
  },
});
