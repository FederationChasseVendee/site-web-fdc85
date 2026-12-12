export const UMAMI_CLOUD_SCRIPT_URL = "https://cloud.umami.is/script.js";

const WEBSITE_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** @param {unknown} value */
export function requireUmamiWebsiteId(value) {
  const websiteId = typeof value === "string" ? value.trim() : "";

  if (!WEBSITE_ID_PATTERN.test(websiteId)) {
    throw new Error(
      "Configuration Umami invalide : renseignez un Website ID valide dans src/content/site.json > analytics.websiteId.",
    );
  }

  return websiteId;
}
