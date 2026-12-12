export type AgendaEvent = {
  date: Date;
  endDate?: Date;
  title: string;
  location?: string;
  note?: string;
  href?: string;
};

export function getUpcomingEvents(events: AgendaEvent[], today = new Date().toISOString().slice(0, 10)) {
  return events
    .filter((event) => (event.endDate ?? event.date).toISOString().slice(0, 10) >= today)
    .sort((a, b) => a.date.valueOf() - b.date.valueOf())
    .slice(0, 4);
}
