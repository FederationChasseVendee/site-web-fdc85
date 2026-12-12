import { SaxesParser } from "saxes";

const atom = "http://www.w3.org/2005/Atom";
const youtube = "http://www.youtube.com/xml/schemas/2015";

function latestVideo(xml) {
  const parser = new SaxesParser({ xmlns: true });
  const path = [];
  const entries = [];
  let entry;
  let field;

  parser.on("opentag", ({ uri, local }) => {
    path.push({ uri, local });
    field = undefined;
    if (path[0]?.uri !== atom || path[0]?.local !== "feed") return;
    if (path.length === 2 && uri === atom && local === "entry") {
      entry = { id: "", title: "", published: "" };
    }
    if (!entry || path.length !== 3) return;
    if (uri === youtube && local === "videoId") field = "id";
    if (uri === atom && (local === "title" || local === "published")) field = local;
  });
  const append = (text) => { if (entry && field) entry[field] += text; };
  parser.on("text", append);
  parser.on("cdata", append);
  parser.on("closetag", () => {
    if (path.length === 2 && entry) {
      entries.push(entry);
      entry = undefined;
    }
    path.pop();
    field = undefined;
  });
  parser.write(xml).close();

  // Do not mistake an older entry for the latest if the feed is malformed.
  if (!entries.length || entries.some(({ id, title, published }) =>
    !/^[A-Za-z0-9_-]{11}$/.test(id) || !title.trim() || !Number.isFinite(Date.parse(published)))) {
    throw new Error("Flux vide ou entrée YouTube incomplète.");
  }
  return entries.sort((a, b) => Date.parse(b.published) - Date.parse(a.published))[0];
}

export async function getYouTubePreview(channelUrl, request = fetch) {
  const channelId = new URL(channelUrl).pathname.match(/^\/channel\/(UC[A-Za-z0-9_-]{22})\/?$/)?.[1];
  if (!channelId) throw new Error("Identifiant de chaîne YouTube introuvable.");

  async function download(url) {
    const response = await request(url, { signal: AbortSignal.timeout(5000), redirect: "error" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response;
  }

  let video;
  try {
    const feed = await download(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
    video = latestVideo(await feed.text());
  } catch (error) {
    console.warn("Aperçu YouTube indisponible :", error);
    return null;
  }

  let thumbnail = null;
  try {
    const response = await download(`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`);
    const image = Buffer.from(await response.arrayBuffer());
    if (response.headers.get("content-type") !== "image/jpeg" ||
      image.length > 128 * 1024 || image[0] !== 0xff || image[1] !== 0xd8) {
      throw new Error("Vignette YouTube non conforme.");
    }
    thumbnail = `data:image/jpeg;base64,${image.toString("base64")}`;
  } catch (error) {
    console.warn("Vignette YouTube indisponible :", error);
  }

  return {
    title: video.title.trim(),
    published: video.published,
    href: `https://www.youtube.com/watch?v=${video.id}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${video.id}`,
    thumbnail,
  };
}
