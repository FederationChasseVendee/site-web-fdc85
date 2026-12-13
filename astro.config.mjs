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
  integrations: [{
    name: "legacy-redirects",
    hooks: {
      "astro:config:setup": ({ injectRoute }) => {
        injectRoute({ pattern: "/_redirects", entrypoint: "./src/lib/redirects.ts", prerender: true });
      },
    },
  }],
  markdown: {
    processor: unified({
      rehypePlugins: [rehypeRaw, [rehypeLocalLinks, { base }]],
    }),
  },
});
