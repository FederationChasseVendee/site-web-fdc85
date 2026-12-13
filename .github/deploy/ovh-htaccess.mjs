import { readFileSync, writeFileSync } from "node:fs";

const redirects = readFileSync("dist/_redirects", "utf8");
const rules = redirects.split(/\r?\n/).filter((line) => line && !line.startsWith("#")).map((line) => {
  const match = line.match(/^\/(\S+) (\/(?!\/)\S*|https:\/\/\S+) 301$/);
  if (!match) throw new Error(`Invalid redirect for OVH: ${line}`);
  const [, source, destination] = match;
  // RewriteRule matches the decoded path without its initial slash in .htaccess.
  const path = decodeURIComponent(source);
  if (/["\s]/u.test(path) || /["\\]/u.test(destination)) {
    throw new Error(`Invalid Apache rule argument: ${line}`);
  }
  const pattern = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const discardQuery = destination === "/" || destination.includes("#") || destination.startsWith("https://");
  return `RewriteRule "^${pattern}$" "${destination}" [R=301,END,NE${discardQuery ? ",QSD" : ""}]`;
});

writeFileSync("dist/.htaccess", [
  "Options -Indexes",
  "DirectoryIndex index.html",
  "RewriteEngine On",
  ...rules,
  "RewriteRule ^404(?:\\.html)?/?$ / [R=302,END,QSD]",
  "RewriteCond %{REQUEST_FILENAME} !-f",
  "RewriteCond %{REQUEST_FILENAME}/index.html !-f",
  "RewriteRule . / [R=302,END,QSD]",
  "",
].join("\n"));
