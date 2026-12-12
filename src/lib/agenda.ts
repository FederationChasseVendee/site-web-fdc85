export type AgendaEvent = {
  date: Date;
  endDate?: Date;
  title: string;
  location?: string;
  note?: string;
  href?: string;
};

const vendeeDay = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit",
});

function todayInVendee(now: Date) {
  const parts = Object.fromEntries(vendeeDay.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function getUpcomingEvents(events: AgendaEvent[], now = new Date()) {
  const today = todayInVendee(now);
  return events
    .filter((event) => (event.endDate ?? event.date).toISOString().slice(0, 10) >= today)
    .sort((a, b) => a.date.valueOf() - b.date.valueOf())
    .slice(0, 4);
}

export function removePastAgendaEvents(list: HTMLElement, empty: HTMLElement, now = new Date()) {
  const today = todayInVendee(now);
  list.querySelectorAll<HTMLElement>("[data-event-end]").forEach((item) => {
    if (item.dataset.eventEnd && item.dataset.eventEnd < today) item.remove();
  });
  empty.hidden = list.children.length > 0;
}
