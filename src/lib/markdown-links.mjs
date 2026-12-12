import { resolvePublicUrl } from "./routes.mjs";

/** @typedef {{properties?: Record<string, unknown>, children?: HtmlNode[]}} HtmlNode */

/** @param {{base: string}} options */
export function rehypeLocalLinks({ base }) {
  const normalizedBase = `/${base.replace(/^\/+|\/+$/g, "")}/`.replace(/\/{2,}/g, "/");
  /** @param {HtmlNode} node */
  function visit(node) {
    for (const attr of ["href", "src"]) {
      const value = node.properties?.[attr];
      if (node.properties && typeof value === "string" && value.startsWith("/") && !value.startsWith("//")) {
        node.properties[attr] = resolvePublicUrl(value, normalizedBase);
      }
    }
    node.children?.forEach(visit);
  }
  return visit;
}
