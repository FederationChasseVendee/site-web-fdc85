import { existsSync, readFileSync, readdirSync } from "node:fs";
import { extname, join, relative } from "node:path";
import { canonicalSlug, procedures, resolvePublicUrl } from "../src/lib/routes.mjs";
import { requireUmamiWebsiteId, UMAMI_CLOUD_SCRIPT_URL } from "../src/lib/umami.mjs";

const configuredBase = process.env.ASTRO_BASE_PATH?.replace(/^\/+|\/+$/g, "");
const base = configuredBase ? `/${configuredBase}/` : "/";
const siteUrl = process.env.ASTRO_SITE ?? "https://fdc85.maury.app";
const adherentPortal = "https://fdc85-2.retriever-ea.fr/html/Connexion.aspx";
const permitValidationPortal = "https://validationpermischasser.chasseurdefrance.com/?federation=FDC_85";
const decladomPortal = "https://decladom.fr/";
const examPractice = "https://www.chasseurdefrance.com/app-mobile-permis-chasse/";
const ekolien = "https://www.ekolien.fr/";
const externalRedirects = new Set([permitValidationPortal, decladomPortal, examPractice, ekolien]);
const retiredAdherentPortalDomain = "fdc85.retriever-ea.fr";
const publicationWarningPatterns = [
  /à confirmer avant publication/i,
  /à vérifier avant publication/i,
  /destination actuelle reste à confirmer/i,
  /\bTODO\b/i,
];
const siteRoot = new URL(base, `${siteUrl.replace(/\/+$/, "")}/`).href;
const absoluteRoot = siteRoot.endsWith("/") ? siteRoot : `${siteRoot}/`;
const basePath = new URL(base, `${siteUrl.replace(/\/+$/, "")}/`).pathname;
const internalAttributePattern = /\s(?:href|src)="(\/(?!\/)[^"]*)"/g;
const mainContentPattern = /<main id="contenu"(?:\s[^>]*)?>([\s\S]*?)<\/main>/;
const distDirectory = "dist";
const site = JSON.parse(readFileSync("src/content/site.json", "utf8"));
const umamiWebsiteId = requireUmamiWebsiteId(site.analytics?.websiteId);
const umamiSrc = ` src="${UMAMI_CLOUD_SCRIPT_URL}"`;

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

function targetFor(url) {
  const pathname = new URL(url, siteRoot).pathname;
  const withoutBase = pathname.startsWith(basePath)
    ? pathname.slice(basePath.length)
    : pathname.replace(/^\/+/, "");
  if (!withoutBase) return join(distDirectory, "index.html");
  return withoutBase.endsWith("/")
    ? join(distDirectory, withoutBase, "index.html")
    : join(distDirectory, withoutBase);
}

const manifestUrl = new URL("manifest.webmanifest", siteRoot);
const manifest = JSON.parse(readFileSync(targetFor(manifestUrl), "utf8"));
const appIcon = new URL("assets/identite/logos/app-180.png", siteRoot);
if (manifest.display !== "standalone" ||
  new URL(manifest.start_url, manifestUrl).href !== siteRoot ||
  new URL(manifest.scope, manifestUrl).href !== siteRoot) {
  throw new Error("L’application installée doit s’ouvrir à la racine du site, sous la base configurée.");
}
for (const [size, purpose] of [[180, "apple"], [192, "any"], [512, "any"], [512, "maskable"]]) {
  const entry = manifest.icons.find((icon) => icon.sizes === `${size}x${size}` && icon.purpose === purpose);
  if (purpose !== "apple" && !entry?.src) {
    throw new Error(`L’icône d’installation ${purpose} de ${size} × ${size} pixels manque au manifeste.`);
  }
  const icon = purpose === "apple" ? appIcon : new URL(entry.src, manifestUrl);
  const png = readFileSync(targetFor(icon));
  if (!icon.href.startsWith(siteRoot) || png.toString("ascii", 12, 16) !== "IHDR" ||
    png.readUInt32BE(16) !== size || png.readUInt32BE(20) !== size) {
    throw new Error(`L’icône d’installation doit être un PNG de ${size} × ${size} pixels.`);
  }
}

const htmlFiles = walk(distDirectory).filter((file) => extname(file) === ".html");
const routeFiles = htmlFiles.filter((file) => !file.endsWith("404.html"));
const documentFiles = walk(join(distDirectory, "assets", "documents"))
  .filter((file) => extname(file).toLowerCase() === ".pdf");

for (const htmlFile of htmlFiles) {
  const html = readFileSync(htmlFile, "utf8");
  const displayPath = relative(distDirectory, htmlFile);
  const h1Count = (html.match(/<h1(?:\s|>)/g) ?? []).length;

  if (html.includes(retiredAdherentPortalDomain)) {
    throw new Error(`Ancien accès Espace Adhérent encore présent dans ${displayPath}.`);
  }
  if (/\shref=["'](?:https?:)?\/\/(?:www\.)?(?:chasseur-vendeen|chasse85)\.fr(?=[:/?#"'])/i.test(html)) {
    throw new Error(`Lien vers l’ancien site de la Fédération dans ${displayPath} : utiliser une destination locale.`);
  }
  if (publicationWarningPatterns.some((pattern) => pattern.test(html))) {
    throw new Error(`Avertissement de chantier encore visible dans le site public généré : ${displayPath}.`);
  }
  if (!html.includes('href="#contenu"') || !mainContentPattern.test(html)) {
    throw new Error(`Lien d’évitement ou zone principale absent dans ${displayPath}`);
  }
  if (h1Count !== 1) {
    throw new Error(`${displayPath} doit contenir exactement un titre h1 (trouvé : ${h1Count}).`);
  }
  if (html.includes("\uFFFD")) {
    throw new Error(`Caractère de remplacement Unicode détecté dans ${displayPath}.`);
  }
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const redirectsExternally = externalRedirects.has(canonical)
    && html.includes(`content="0; url=${canonical}"`)
    && html.includes('<meta name="robots" content="noindex, follow">');
  if (!canonical?.startsWith(absoluteRoot) && !redirectsExternally) {
    throw new Error(`URL canonique absente ou hors de ${absoluteRoot} dans ${displayPath}.`);
  }

  const umamiScripts = html.match(/<script\b[^>]*>/g)
    ?.filter((script) => script.includes(umamiSrc) || script.includes(" data-website-id=")) ?? [];
  const isRedirect = html.includes('<meta http-equiv="refresh"');
  const hasManifest = html.includes(`<link rel="manifest" href="${manifestUrl.pathname}">`);
  const hasAppleIcon = html.includes(`<link rel="apple-touch-icon" href="${appIcon.pathname}">`);
  const hasInstallPanel = /<section\b[^>]* data-app-install hidden\b/.test(html);
  if (isRedirect ? (hasManifest || hasAppleIcon || hasInstallPanel) : !(hasManifest && hasAppleIcon && hasInstallPanel)) {
    throw new Error(`Déclaration ou panneau d’installation incorrect dans ${displayPath}.`);
  }
  const analyticsTemplate = html.match(/<template data-privacy-analytics\b[^>]*>([\s\S]*?)<\/template>/)?.[1];
  if (isRedirect ? umamiScripts.length !== 0 : (
    umamiScripts.length !== 1 || !analyticsTemplate?.includes(umamiScripts[0])
    || !umamiScripts[0].includes(umamiSrc)
    || !umamiScripts[0].includes(` data-website-id="${umamiWebsiteId}"`)
    || !umamiScripts[0].includes(' data-do-not-track="true"')
    || !html.includes("data-privacy-open")
  )) {
    throw new Error(`Le script Umami doit rester inerte avant le consentement dans ${displayPath}.`);
  }

  for (const image of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\salt="[^"]*"/.test(image[0])) {
      throw new Error(`Image sans attribut alt dans ${displayPath}`);
    }
  }

  for (const match of html.matchAll(internalAttributePattern)) {
    if (!match[1].startsWith(basePath)) {
      throw new Error(`Lien local sans le préfixe ${basePath} dans ${displayPath} : ${match[1]}`);
    }
    const target = targetFor(match[1]);
    if (!existsSync(target)) {
      throw new Error(`Cible locale absente dans ${displayPath} : ${match[1]}`);
    }
  }

  for (const anchor of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>.*?<\/a>/gs)) {
    if (!/\srel="[^"]*noreferrer[^"]*"/.test(anchor[0]) || !anchor[0].includes("nouvel onglet")) {
      throw new Error(`Lien externe non annoncé ou sans rel=noreferrer dans ${displayPath}`);
    }
  }
}

for (const file of documentFiles) {
  if (readFileSync(file).subarray(0, 4).toString("ascii") !== "%PDF") {
    throw new Error(`Le document ${relative(distDirectory, file)} n’est pas un PDF valide.`);
  }
}

const redirectDirectory = join("src", "content", "redirects");
const redirectFiles = walk(redirectDirectory).filter((file) => extname(file) === ".md");
const unicodeRedirects = [
  "📢-securite-et-chasse-une-convention-renforcee-avec-la-gendarmerie",
  "🟢-ouverture-des-validations-du-permis-de-chasser-2026-2027-🟢",
  "🕊️-tourterelle-des-bois-ouverture-dimanche-30-aout",
];
for (const file of redirectFiles) {
  const source = readFileSync(file, "utf8");
  const destination = source.match(/^destination:\s*(.+)$/m)?.[1]?.trim();
  if (!destination) {
    throw new Error(`Destination absente dans ${file}.`);
  }

  for (const route of unicodeRedirects) {
    const html = readFileSync(join(distDirectory, route, "index.html"), "utf8");
    if (!html.includes('<meta name="robots" content="noindex, follow">')
      || !html.includes(`<link rel="canonical" href="${absoluteRoot}`)) {
      throw new Error(`Redirection Unicode incomplète pour /${route}/.`);
    }
  }

  const route = relative(redirectDirectory, file).replace(/\\/g, "/").replace(/\.md$/, "");
  const html = readFileSync(join(distDirectory, ...route.split("/"), "index.html"), "utf8");
  const resolvedDestination = resolvePublicUrl(destination, base);
  const canonicalDestination = new URL(resolvedDestination, siteUrl).href;

  if (!html.includes(`content="0; url=${resolvedDestination}"`)) {
    throw new Error(`Redirection HTML absente ou incorrecte pour /${route}/.`);
  }
  if (!html.includes(`rel="canonical" href="${canonicalDestination}"`)) {
    throw new Error(`URL canonique incorrecte pour /${route}/.`);
  }
  if (!html.includes(`href="${resolvedDestination}"`)) {
    throw new Error(`Lien de secours visible absent pour /${route}/.`);
  }
  if (!html.includes('<meta name="robots" content="noindex, follow">')) {
    throw new Error(`Directive noindex absente pour la redirection /${route}/.`);
  }
}

let reorganizedCount = 0;
for (const collection of ["standard-pages", "crossroads", "indexes", "trainings", "species"]) {
  const directory = join("src", "content", collection);
  for (const file of walk(directory).filter((file) => extname(file) === ".md")) {
    const oldRoute = relative(directory, file).replace(/\\/g, "/").replace(/\.md$/, "");
    const canonicalRoute = canonicalSlug(oldRoute);
    if (oldRoute === canonicalRoute) continue;
    const oldHtml = readFileSync(join(distDirectory, ...oldRoute.split("/"), "index.html"), "utf8");
    const destination = `${base}${canonicalRoute}/`;
    if (!oldHtml.includes(`content="0; url=${destination}"`)
      || !oldHtml.includes(`<link rel="canonical" href="${absoluteRoot}${canonicalRoute}/"`)
      || !oldHtml.includes('content="noindex, follow"')) {
      throw new Error(`Ancienne URL réorganisée sans redirection canonique : ${oldRoute}`);
    }
    reorganizedCount += 1;
  }
}

for (const xmlFile of ["sitemap.xml", "feed.xml"]) {
  const xml = readFileSync(join(distDirectory, xmlFile), "utf8");
  if (!xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>') || xml.includes("\uFFFD")) {
    throw new Error(`${xmlFile} n’est pas un document XML UTF-8 exploitable.`);
  }
  const urls = xmlFile === "sitemap.xml" ? /<loc>([^<]+)<\/loc>/g : /<link href="([^"]+)"/g;
  for (const [, url] of xml.matchAll(urls)) {
    if (!url.startsWith(absoluteRoot) || !existsSync(targetFor(url))) {
      throw new Error(`URL hors du site ou cible absente dans ${xmlFile} : ${url}`);
    }
  }
}

const sitemap = readFileSync(join(distDirectory, "sitemap.xml"), "utf8");
const articleDirectory = join("src", "content", "articles");
const articleSources = walk(articleDirectory).filter((file) => extname(file) === ".md");
if (!articleSources.length) {
  throw new Error("La collection Articles est vide.");
}
for (const file of articleSources) {
  const route = canonicalSlug(relative(articleDirectory, file).replace(/\\/g, "/").replace(/\.md$/, "").toLowerCase());
  if (!existsSync(join(distDirectory, route, "index.html"))) {
    throw new Error(`Route d’article absente pour ${file} : /${route}/.`);
  }
  const url = new URL(`${route}/`, absoluteRoot).href;
  if (!sitemap.includes(`<loc>${url}</loc>`)) {
    throw new Error(`Article absent du sitemap : ${url}`);
  }
}
const challengePage = readFileSync(join(distDirectory, canonicalSlug("challenge-departemental-vendee-2026"), "index.html"), "utf8");
const challengePosterSrc = `${new URL(base, siteUrl).pathname}assets/articles/challenge-departemental-vendee-2026/couverture.webp`;
const challengeArticle = challengePage.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? "";
if (!challengeArticle.includes(`src="${challengePosterSrc}"`) ||
  (challengePage.match(/<img\b[^>]*>/g) ?? []).filter((image) => image.includes(`src="${challengePosterSrc}"`)).length !== 1) {
  throw new Error("L’affiche du Challenge doit apparaître une seule fois, dans le corps de l’article.");
}
if (sitemap.includes("📢") || sitemap.includes("🟢") || sitemap.includes("🕊")) {
  throw new Error("Les pages de redirection ne doivent pas être indexées dans le sitemap.");
}

const robots = readFileSync(join(distDirectory, "robots.txt"), "utf8");
if (!robots.includes(`Allow: ${new URL(base, siteUrl).pathname}`)
  || !robots.includes(`Sitemap: ${new URL("sitemap.xml", absoluteRoot).href}`)) {
  throw new Error("robots.txt ne référence pas correctement la base de production et le sitemap.");
}

const homeHtml = readFileSync(join(distDirectory, "index.html"), "utf8");
const homeNewsCards = homeHtml.match(/<div\b[^>]*\bid="home-news"[^>]*>([\s\S]*?<\/article>)\s*<\/div>/)?.[1];
if (homeNewsCards) {
  const fallbackSrc = resolvePublicUrl("assets/identite/silhouette-animaux.svg", base);
  for (const card of homeNewsCards.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)) {
    const articlePath = card[1].match(/<h3\b[^>]*>\s*<a\b[^>]*\bhref="([^"]+)"/)?.[1];
    if (!articlePath) throw new Error("Lien d’article absent d’une carte d’actualité de l’accueil.");
    const articleHtml = readFileSync(targetFor(articlePath), "utf8");
    const articleData = Array.from(articleHtml.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g),
      ([, json]) => JSON.parse(json)).find((data) => data["@type"] === "NewsArticle");
    if (!articleData) throw new Error(`Données de l’article absentes pour ${articlePath}.`);
    const expectedSrc = articleData.image ? new URL(articleData.image).pathname : fallbackSrc;
    const image = card[1].match(/<img\b[^>]*>/)?.[0];
    if (!image?.includes(`src="${expectedSrc}"`) || !image.includes('alt=""')) {
      throw new Error(`Image d’illustration incorrecte sur la carte d’accueil de ${articlePath}.`);
    }
  }
}
const mainHome = homeHtml.match(mainContentPattern)?.[1];
if (!mainHome || /02\s*51\s*47\s*80\s*90|tel:/.test(mainHome)) {
  throw new Error("Les coordonnées ne doivent pas apparaître dans le contenu principal de l’accueil.");
}
const socialPreviews = mainHome.match(/<section\b[^>]*aria-labelledby="social-title"[^>]*>[\s\S]*?<\/section>/)?.[0];
const hasPlayer = socialPreviews?.includes('data-social-embed="youtube"');
const templatePattern = /<template\b[^>]*>([\s\S]*?)<\/template>/g;
const templates = [...(socialPreviews ?? "").matchAll(templatePattern)].map(([, content]) => content);
const activeSocialHtml = socialPreviews?.replace(templatePattern, "");
if (!socialPreviews ||
  /<(?:iframe|script|embed|object)\b|\s(?:src|srcset)="(?:https?:)?\/\//i.test(activeSocialHtml) ||
  /<time\b/.test(socialPreviews)) {
  throw new Error("Le bloc social ne doit contenir ni lecteur actif ni date de publication dans le HTML initial.");
}
const socialLinks = activeSocialHtml.match(/<ul\b[^>]*aria-label="Réseaux sociaux"[^>]*>[\s\S]*?<\/ul>/)?.[0];
const socialDestinations = [...(socialLinks ?? "").matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(([, href]) => href);
if (!socialLinks ||
  socialDestinations.length !== 3 ||
  !socialLinks.includes('href="https://www.facebook.com/chasse85"') ||
  !socialLinks.includes('href="https://www.instagram.com/fdcvendee/"') ||
  !/href="https:\/\/www\.youtube\.com\/channel\/UC[A-Za-z0-9_-]{22}"/.test(socialLinks)) {
  throw new Error("Les trois réseaux sociaux doivent être regroupés dans une seule liste de liens.");
}
const youtubeTemplates = templates.filter((content) =>
  /src="https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]{11}"/.test(content));
if (youtubeTemplates.length !== (hasPlayer ? 1 : 0)) {
  throw new Error("Le lecteur YouTube différé doit cibler une vidéo sans lecture automatique.");
}
const videoId = youtubeTemplates[0]?.match(/\/embed\/([A-Za-z0-9_-]{11})"/)?.[1];
const externalDestinations = [...activeSocialHtml.matchAll(/<a\b[^>]*class="[^"]*\bsocial-external\b[^"]*"[^>]*>/g)]
  .map(([tag]) => tag.includes('target="_blank"') ? tag.match(/\bhref="([^"]+)"/)?.[1] : null);
const expectedDestinations = [
  ...(videoId ? [`https://www.youtube.com/watch?v=${videoId}`] : []),
  "https://www.facebook.com/chasse85",
];
if (externalDestinations.length !== expectedDestinations.length ||
  externalDestinations.some((href, index) => href !== expectedDestinations[index]) ||
  /data-privacy-media|<button\b/.test(activeSocialHtml)) {
  throw new Error("Les modules sociaux doivent ouvrir leur contenu dans un nouvel onglet sans bouton de consentement.");
}
const facebookSrc = templates
  .map((content) => content.match(/\bsrc="(https:\/\/www\.facebook\.com\/plugins\/page\.php\?[^"]+)"/)?.[1])
  .find(Boolean);
const facebookPlugin = facebookSrc ? new URL(facebookSrc.replaceAll("&amp;", "&")) : null;
if (templates.length !== youtubeTemplates.length + 1 ||
  !socialPreviews.includes('data-social-embed="facebook"') ||
  facebookPlugin?.searchParams.get("href") !== "https://www.facebook.com/chasse85" ||
  facebookPlugin.searchParams.get("tabs") !== "timeline") {
  throw new Error("Le bloc Facebook doit différer le chargement du fil officiel de la Fédération.");
}
if (homeHtml.indexOf('class="home-folders') > homeHtml.indexOf('class="section news-section')) {
  throw new Error("Les démarches doivent précéder les actualités.");
}
const proceduresHtml = readFileSync(join(distDirectory, "mes-demarches", "index.html"), "utf8");
const proceduresMain = proceduresHtml.match(mainContentPattern)?.[1];
for (const procedure of procedures) {
  if (!proceduresMain?.includes(`href="${resolvePublicUrl(procedure.url, base)}"`)) {
    throw new Error(`Démarche absente de Vos démarches : ${procedure.title}`);
  }
}
const beginnerHtml = readFileSync(join(distDirectory, "devenir-chasseur", "index.html"), "utf8");
const beginnerMain = beginnerHtml.match(mainContentPattern)?.[1];
for (const url of ["mes-demarches/passer-mon-permis/", permitValidationPortal]) {
  if (!beginnerMain?.includes(`href="${resolvePublicUrl(url, base)}"`)) {
    throw new Error(`Le parcours Devenir chasseur doit rejoindre la démarche unique : ${url}`);
  }
}
for (const route of ["mes-demarches/", ...procedures.map(({ url }) => url).filter((url) => !url.startsWith("https://"))]) {
  if (!sitemap.includes(`<loc>${absoluteRoot}${route}</loc>`)) {
    throw new Error(`Nouvelle démarche absente du sitemap : ${route}`);
  }
  const catalogueHtml = readFileSync(join(distDirectory, "formations", "index.html"), "utf8");
  if (!catalogueHtml.includes('id="securite-decennale"') || !catalogueHtml.includes(`href="${adherentPortal}"`)) {
    throw new Error("Le catalogue doit conserver l’accès à la sécurité décennale.");
  }
  if (sitemap.includes(`<loc>${absoluteRoot}mes-demarches/se-former/</loc>`)) {
    throw new Error("L’ancienne entrée Se former doit rediriger vers le catalogue, sans être indexée.");
  }
}
for (const route of [
  "mes-demarches/valider-mon-permis/",
  "chasser-en-vendee/validation-du-permis/",
  "je-valide-mon-permis/",
  "je-suis-chasseur/validite-du-permis/",
]) {
  const html = readFileSync(targetFor(`${base}${route}`), "utf8");
  if (!html.includes(`content="0; url=${permitValidationPortal}"`)
    || sitemap.includes(`<loc>${absoluteRoot}${route}</loc>`)) {
    throw new Error(`L’ancienne adresse de validation doit rediriger vers le portail et être exclue du sitemap : ${route}`);
  }
}
const headerShortcuts = homeHtml.match(/<nav class="header-shortcuts"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
if (!headerShortcuts?.includes(`href="${permitValidationPortal}"`)) {
  throw new Error("L’en-tête doit proposer un lien direct vers le portail de validation.");
}
const header = homeHtml.match(/<header class="site-header"[^>]*>([\s\S]*?)<\/header>/)?.[1];
if (!header?.includes('role="search"') || !header.includes('placeholder="Recherche"')
  || !header.includes(`src="${base}scripts/site-search.js"`)) {
  throw new Error("Le champ de recherche et son script doivent être présents dans l’en-tête.");
}
const spacesHtml = readFileSync(join(distDirectory, "mes-demarches", "mon-espace", "index.html"), "utf8");
if (!spacesHtml.includes(`href="${adherentPortal}"`)) {
  throw new Error("Accès externe RETRIEVER Espace Adhérent perdu.");
}
const spaceProcedure = procedures.find(({ group }) => group === "space");
if (!spaceProcedure?.text.includes("RETRIEVER") || spaceProcedure.text.includes("Deux espaces")) {
  throw new Error("Le texte de la démarche Espace Adhérent doit refléter l’accès unique RETRIEVER.");
}
const navigationBlocks = [...homeHtml.matchAll(/<nav[^>]*aria-label="Navigation principale"[^>]*>(.*?)<\/nav>/gs)];
if (navigationBlocks.length !== 1) {
  throw new Error("La navigation principale complète n’a pas été trouvée.");
}

if (
  !homeHtml.includes('<details class="site-menu">') ||
  !homeHtml.includes('aria-controls="site-menu-panel"') ||
  !homeHtml.includes('aria-expanded="false"') ||
  !homeHtml.includes("<span>Menu</span>")
) {
  throw new Error("Le bouton Menu doit être présent et annoncer son état initial fermé.");
}

const navigationHtml = navigationBlocks[0][1];
const menuLinks = [...navigationHtml.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((match) => match[1]);
const expectedNavigation = [
  "la-federation/",
  "mes-demarches/",
  "ressources/",
  "chasser-en-vendee/",
  "communication-et-actualites/",
  "gestion-des-territoires/",
  "nature-et-biodiversite/",
].map((url) => `${base}${url}`);
const sections = navigationHtml.match(/<div class="menu-sections">([\s\S]*?)<\/div>/)?.[1] ?? "";
const sectionLinks = [...sections.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((match) => match[1]);
if (sectionLinks.join() !== expectedNavigation.join()) {
  throw new Error("Le menu doit suivre les sept rubriques du PDF Arborescence - 111226, dans l’ordre.");
}
if (menuLinks.length > 18 || menuLinks.length !== new Set(menuLinks).size) {
  throw new Error("Le menu doit rester limité aux rubriques et aux raccourcis prioritaires, sans doublons.");
}
for (const url of [
  permitValidationPortal,
  "mes-demarches/passer-mon-permis/",
  "formations/",
  "mes-demarches/declarer-un-degat/",
  "chasser-en-vendee/dates-de-chasse/",
  "chasser-en-vendee/prevention-et-securite/",
  "chasser-en-vendee/gestion-cynegetique/",
  "actualites/",
  "devenir-chasseur/",
  "contact/",
]) {
  if (!menuLinks.includes(resolvePublicUrl(url, base))) {
    throw new Error(`Raccourci prioritaire absent du menu : ${url}`);
  }
}
const adherentLinkCount = navigationHtml.split(`href="${adherentPortal}"`).length - 1;
const adherentLabelCount = navigationHtml.split("Espace Adhérent").length - 1;
if (adherentLinkCount !== 1 || adherentLabelCount !== 1) {
  throw new Error("Le menu complet doit proposer un seul accès Espace Adhérent vers RETRIEVER.");
}
if (/Espace ma[iî]tre d['’]équipage/i.test(navigationHtml)) {
  throw new Error("L’ancien sous-choix maître d’équipage doit être absent du menu.");
}
for (const url of [
  "mes-demarches/declarer-un-degat/grand-gibier/",
  decladomPortal,
  "mes-demarches/declarer-une-perte/permis/",
  "mes-demarches/declarer-une-perte/arme/",
]) {
  if (!proceduresMain?.includes(`href="${resolvePublicUrl(url, base)}"`)) {
    throw new Error(`Sous-choix absent de Vos démarches : ${url}`);
  }
}

for (const [parent, children] of [
  ["gestion-des-territoires/", [
    "gestion-des-territoires/gerer-son-territoire/",
    "gestion-des-territoires/amenager-son-territoire/",
  ]],
  ["nature-et-biodiversite/", ["nature-et-biodiversite/grands-projets/"]],
  ["nature-et-biodiversite/grands-projets/", ["nature-et-biodiversite/grands-projets/life-palustris/"]],
  ["nature-et-biodiversite/territoires/", [
    "nature-et-biodiversite/territoires/ferme-de-choisy/",
    "nature-et-biodiversite/territoires/roucheres/",
  ]],
  ["la-federation/", ["nature-et-biodiversite/territoires/"]],
  ["chasser-en-vendee/", ["bilans-de-plan-de-chasse/"]],
]) {
  const main = readFileSync(targetFor(`${base}${parent}`), "utf8").match(mainContentPattern)?.[1];
  for (const child of children) {
    if (!main?.includes(`href="${base}${child}"`)) {
      throw new Error(`Page /${child} inaccessible depuis le contenu de /${parent}.`);
    }
  }
}

if (!readFileSync(targetFor(`${base}gestion-des-territoires/gerer-son-territoire/`), "utf8").includes('id="terrains-publics"')) {
  throw new Error("La section « Terrains publics » doit rester accessible depuis l’ancienne adresse « Les biens publics ».");
}

for (const [route, destination, formerRoute] of [
  ["mes-demarches/declarer-un-degat/", decladomPortal, "mes-demarches/declarer-un-degat/decladom/"],
  ["devenir-chasseur/", examPractice, "devenir-chasseur/entrainement-examen/"],
  ["nature-et-biodiversite/", ekolien, "nature-et-biodiversite/ekolien/"],
  ["nature-et-biodiversite/", "/la-federation/partenaires/", "nature-et-biodiversite/partenariats/"],
]) {
  const main = readFileSync(targetFor(`${base}${route}`), "utf8").match(mainContentPattern)?.[1];
  if (!main?.includes(`href="${resolvePublicUrl(destination, base)}"`)
    || main.includes(`href="${base}${formerRoute}"`)
    || sitemap.includes(`<loc>${absoluteRoot}${formerRoute}</loc>`)) {
    throw new Error(`Lien direct absent ou ancienne page encore visible : ${formerRoute}`);
  }
}

for (const [route, action] of [
  ["mes-demarches/declarer-un-degat/grand-gibier/", "/contact/"],
  ["mes-demarches/passer-mon-permis/", "https://permischasser.ofb.fr/"],
  ["mes-demarches/declarer-une-perte/permis/", "https://permischasser.ofb.fr/"],
  ["mes-demarches/mon-espace/", adherentPortal],
]) {
  const main = readFileSync(targetFor(`${base}${route}`), "utf8").match(mainContentPattern)?.[1];
  const primary = `<a class="button button-primary" href="${resolvePublicUrl(action, base)}"`;
  const article = main?.match(/<article class="prose">([\s\S]*?)<\/article>/)?.[1];
  if (!article?.includes(primary)) {
    throw new Error(`Bouton principal absent du corps de la page : ${route}`);
  }
}

for (const action of site.primaryActions) {
  const href = /^https?:|^mailto:|^tel:/.test(action.url) ? action.url : `${base}${action.url}`;
  if (!homeHtml.includes(`href="${href}"`)) {
    throw new Error(`Action prioritaire absente de l’accueil : ${action.label}`);
  }
}

if (!homeHtml.includes(`href="${base}" aria-label="${site.shortName} — Accueil"`)) {
  throw new Error("Le logo ne fournit pas de retour explicite vers l’accueil.");
}

for (const htmlFile of routeFiles) {
  if (htmlFile.endsWith(join(distDirectory, "index.html"))) continue;
  const html = readFileSync(htmlFile, "utf8");
  if (!html.includes('aria-label="Fil d’Ariane"')) {
    throw new Error(`Fil d’Ariane absent dans ${relative(distDirectory, htmlFile)}`);
  }
}

console.log(
  `${routeFiles.length} routes, ${articleSources.length} articles, ${redirectFiles.length + reorganizedCount} redirections, ${documentFiles.length} PDF, leurs liens, leurs médias, le sitemap, le flux et les repères d’accessibilité ont été vérifiés sous ${base}.`,
);
