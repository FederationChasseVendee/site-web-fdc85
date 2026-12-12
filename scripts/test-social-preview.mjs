import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/components/SocialPreviews.astro", import.meta.url), "utf8");
const script = source.match(/<script>([\s\S]*?)<\/script>/)[1];
const javascript = ts.transpile(script, { target: ts.ScriptTarget.ES2022 });

function setup() {
  const button = () => ({
    hidden: true,
    focused: false,
    handlers: {},
    addEventListener(event, handler) { this.handlers[event] = handler; },
    focus() { this.focused = true; },
  });
  const load = button();
  const close = button();
  const thumbnail = { hidden: false };
  const iframe = { focused: false, focus() { this.focused = true; } };
  const player = {
    hidden: true,
    children: [],
    replaceChildren(...children) { this.children = children; },
    querySelector() { return this.children[0] ?? null; },
  };
  const template = { content: { cloneNode() { return iframe; } } };
  const elements = {
    "[data-video-thumbnail]": thumbnail,
    "[data-video-load]": load,
    "[data-video-close]": close,
    "[data-video-player]": player,
    "[data-video-template]": template,
  };
  const preview = { querySelector(selector) { return elements[selector] ?? null; } };
  vm.runInNewContext(javascript, { document: { querySelector() { return preview; } } });
  return { load, close, thumbnail, player, iframe };
}

test("le lecteur externe reste absent tant que le visiteur ne l'active pas", () => {
  const { load, close, thumbnail, player } = setup();
  assert.equal(load.hidden, false);
  assert.equal(close.hidden, true);
  assert.equal(thumbnail.hidden, false);
  assert.equal(player.hidden, true);
  assert.equal(player.children.length, 0);
});

test("ouvrir puis fermer le lecteur retire la vidéo et restaure le focus", () => {
  const { load, close, thumbnail, player, iframe } = setup();
  load.handlers.click();
  assert.equal(player.children.length, 1);
  assert.equal(player.hidden, false);
  assert.equal(thumbnail.hidden, true);
  assert.equal(close.hidden, false);
  assert.equal(iframe.focused, true);

  close.handlers.click();
  assert.equal(player.children.length, 0);
  assert.equal(player.hidden, true);
  assert.equal(thumbnail.hidden, false);
  assert.equal(close.hidden, true);
  assert.equal(load.focused, true);
  load.handlers.click();
  assert.equal(player.children.length, 1);
});
