import assert from "node:assert/strict";
import test from "node:test";
import { getUpcomingEvents, removePastAgendaEvents } from "../src/lib/agenda.ts";

test("la fermeture reste affichée jusqu'au 28 février inclus puis disparaît", () => {
  const closure = { title: "Fermeture de la chasse", date: new Date("2027-02-28") };
  assert.deepEqual(getUpcomingEvents([closure], new Date("2027-02-27T12:00:00Z")), [closure]);
  assert.deepEqual(getUpcomingEvents([closure], new Date("2027-02-28T22:59:59Z")), [closure]);
  assert.deepEqual(getUpcomingEvents([closure], new Date("2027-02-28T23:00:00Z")), []);
});

test("l'agenda mélange les événements et les formations sans perdre les sessions en cours", () => {
  const events = [
    { title: "Fermeture", date: new Date("2027-02-28") },
    { title: "Formation en cours", date: new Date("2027-02-25"), endDate: new Date("2027-02-28"), location: "Lieu de formation", note: "Deux sessions" },
    { title: "Formation terminée", date: new Date("2027-02-25"), endDate: new Date("2027-02-27") },
    ...[1, 2, 3, 4].map((day) => ({ title: `Formation ${day}`, date: new Date(`2027-03-0${day}`) })),
  ];
  const now = new Date("2027-02-28T12:00:00Z");
  assert.deepEqual(getUpcomingEvents(events, now), [events[1], events[0], events[3], events[4]]);
  assert.deepEqual(getUpcomingEvents([], now), []);
});

test("sur une page statique déjà générée, les événements passés sont retirés et l'état vide revient", () => {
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
  const runAt = (instant) => removePastAgendaEvents(events, empty, new Date(instant));
  runAt("2027-02-28T22:59:59Z");
  assert.equal(events.children.length, 2);
  runAt("2027-02-28T23:00:00Z");
  assert.equal(events.children.length, 1);
  assert.equal(empty.hidden, true);
  runAt("2027-03-02T23:00:00Z");
  assert.equal(events.children.length, 0);
  assert.equal(empty.hidden, false);
});
