import assert from "node:assert/strict";
import test from "node:test";
import { getYouTubePreview } from "../src/lib/youtube-preview.mjs";

const channel = "https://www.youtube.com/channel/UCC6nzlcPK5KrdXBN8A2vgpw";
const feedUrl = "https://www.youtube.com/feeds/videos.xml?channel_id=UCC6nzlcPK5KrdXBN8A2vgpw";
const thumbnailUrl = "https://i.ytimg.com/vi/newest00001/hqdefault.jpg";
const feed = `<?xml version="1.0"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015">
  <entry>
    <yt:videoId>older000001</yt:videoId><title>Ancienne vidéo</title>
    <published>2026-01-01T09:00:00Z</published><updated>2026-11-02T09:00:00Z</updated>
  </entry>
  <entry>
    <yt:videoId>newest00001</yt:videoId><title>Forêt &amp; biodiversité</title>
    <published>2026-10-02T14:30:00Z</published>
  </entry>
</feed>`;

test("sélectionne la dernière publication et sert sa vignette sans URL tierce", async () => {
  const jpeg = Uint8Array.of(0xff, 0xd8, 0xff, 0xd9);
  const calls = [];
  const preview = await getYouTubePreview(channel, async (url) => {
    calls.push(url);
    return url === feedUrl ? new Response(feed) : new Response(jpeg, { headers: { "content-type": "image/jpeg" } });
  });
  assert.deepEqual(calls, [feedUrl, thumbnailUrl]);
  assert.deepEqual(preview, {
    title: "Forêt & biodiversité",
    embedUrl: "https://www.youtube-nocookie.com/embed/newest00001",
    watchUrl: "https://www.youtube.com/watch?v=newest00001",
    thumbnail: `data:image/jpeg;base64,${Buffer.from(jpeg).toString("base64")}`,
  });
});

test("ne présente pas une publication plus ancienne si le flux n’est pas fiable", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const invalidFeed = feed.replace("2026-10-02T14:30:00Z", "unknown");
  for (const response of [new Response(invalidFeed), new Response(null, { status: 503 })]) {
    const calls = [];
    assert.equal(await getYouTubePreview(channel, async (url) => {
      calls.push(url);
      return response;
    }), null);
    assert.deepEqual(calls, [feedUrl]);
  }
  assert.equal(warn.mock.callCount(), 2);
});

test("garde le lecteur de la vidéo vérifiée si la vignette ne peut pas être servie", async (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const preview = await getYouTubePreview(channel, async (url) =>
    url === feedUrl ? new Response(feed) : new Response("<html>Indisponible</html>"),
  );
  assert.equal(preview.embedUrl, "https://www.youtube-nocookie.com/embed/newest00001");
  assert.equal(preview.watchUrl, "https://www.youtube.com/watch?v=newest00001");
  assert.equal(preview.thumbnail, null);
  assert.equal(warn.mock.callCount(), 1);
});
