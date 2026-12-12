import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { getUpcomingEvents } from "../src/lib/agenda.ts";

test("la fermeture reste affichée jusqu'au 28 février inclus puis disparaît", () => {
  const closure = { title: "Fermeture de la chasse", date: new Date("2027-02-28") };
  assert.deepEqual(getUpcomingEvents([closure], "2027-02-27"), [closure]);
  assert.deepEqual(getUpcomingEvents([closure], "2027-02-28"), [closure]);
  assert.deepEqual(getUpcomingEvents([closure], "2027-03-01"), []);
});

test("l'agenda mélange les événements et les formations sans perdre les sessions en cours", () => {
  const events = [
    { title: "Fermeture", date: new Date("2027-02-28") },
    { title: "Formation en cours", date: new Date("2027-02-25"), endDate: new Date("2027-02-28"), location: "Lieu de formation", note: "Deux sessions" },
    { title: "Formation terminée", date: new Date("2027-02-25"), endDate: new Date("2027-02-27") },
    ...[1, 2, 3, 4].map((day) => ({ title: `Formation ${day}`, date: new Date(`2027-03-0${day}`) })),
  ];
  assert.deepEqual(getUpcomingEvents(events, "2027-02-28"), [events[1], events[0], events[3], events[4]]);
  assert.deepEqual(getUpcomingEvents([], "2027-02-28"), []);
});

test("sur une page statique déjà générée, les événements passés sont retirés et l'état vide revient", () => {
  const page = readFileSync(new URL("../src/pages/index.astro", import.meta.url), "utf8");
  const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];
  const javascript = ts.transpile(script, { target: ts.ScriptTarget.ES2022 });
  const empty = { hidden: true };
  const events = {
    children: [
      { dataset: { eventEnd: "2027-02-28" } },
      { dataset: { eventEnd: "2027-03-02" } },
    ],
    querySelectorAll() { return [...this.children]; },
  };
  events.children.forEach((event) => {
    event.remove = () => { events.children = events.children.filter((item) => item !== event); };
  });
  const document = {
    querySelector(selector) {
      return { ".home-events": events, ".home-events-empty": empty }[selector] ?? null;
    },
  };
  const runAt = (date) => vm.runInNewContext(javascript, {
    document,
    Date: class extends Date { constructor() { super(`${date}T12:00:00`); } },
  });
  runAt("2027-02-28");
  assert.equal(events.children.length, 2);
  runAt("2027-03-01");
  assert.equal(events.children.length, 1);
  assert.equal(empty.hidden, true);
  runAt("2027-03-03");
  assert.equal(events.children.length, 0);
  assert.equal(empty.hidden, false);
});
