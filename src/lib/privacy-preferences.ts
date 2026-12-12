export const storageKey = "fdc85-privacy-v1";
export const services = ["analytics", "youtube", "facebook"] as const;
export type Choices = Record<(typeof services)[number], boolean>;

const retention = 180 * 24 * 60 * 60 * 1000;

export function readPreferences(raw: string | null, now = Date.now()): Choices | null {
  const match = raw?.match(/^([01])([01])([01]):(\d{13})$/);
  if (!match) return null;
  const savedAt = Number(match[4]);
  if (savedAt > now || now - savedAt >= retention) return null;
  return { analytics: match[1] === "1", youtube: match[2] === "1", facebook: match[3] === "1" };
}

export function serializePreferences(choices: Choices, now = Date.now()): string {
  return `${services.map((service) => Number(choices[service])).join("")}:${now}`;
}
