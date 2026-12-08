import { render, screen, fireEvent } from "@testing-library/react";
import EventsSection, { groupEvents } from "./EventsSection";

const show = (id, name, venue, localDate) => ({
  id, name, url: "https://tickets.example/" + id,
  dates: { start: { localDate, localTime: "20:00:00" } },
  _embedded: { venues: [{ id: venue, name: venue, city: { name: "Rome" } }] },
});

// Ticketmaster order is by relevance, not date
const events = [
  show("a3", "Tosca", "Opera", "2026-12-18"),
  show("b1", "Jazz Night", "Auditorium", "2026-12-16"),
  show("a1", "Tosca", "Opera", "2026-12-15"),
  show("c1", "Tosca", "Other Theatre", "2026-12-20"),
  show("a2", "Tosca", "Opera", "2026-12-17"),
];

test("groups repeat dates of the same show at the same venue, in date order", () => {
  const groups = groupEvents(events);
  expect(groups.map((g) => [g.name, g.dates[0].localDate, g.dates.length])).toEqual([
    ["Tosca", "2026-12-15", 3],
    ["Jazz Night", "2026-12-16", 1],
    ["Tosca", "2026-12-20", 1],
  ]);
  expect(groups[0].dates.map((d) => d.localDate)).toEqual(["2026-12-15", "2026-12-17", "2026-12-18"]);
});

test("renders one card per group with its first date and extra dates", () => {
  render(<EventsSection events={events} eventsLoading={false} />);
  expect(screen.getAllByRole("link")).toHaveLength(3);
  expect(screen.getByText("+2 more dates")).toBeInTheDocument();
  expect(screen.getByText("3")).toBeInTheDocument(); // count pill
});

test("shows an empty state when there are no events", () => {
  render(<EventsSection events={[]} eventsLoading={false} />);
  expect(screen.getByText("No events found for these dates")).toBeInTheDocument();
});

test("a picked day lists its events by time, including later dates of a show", () => {
  const setDay = vi.fn();
  const late = show("d1", "Early Film", "Cinema", "2026-12-17");
  late.dates.start.localTime = "15:30:00";
  const { rerender } = render(<EventsSection events={[...events, late]} day="2026-12-17" setDay={setDay} />);
  expect(screen.getByRole("heading", { name: "Events on Thu 17 Dec" })).toBeInTheDocument();
  expect(screen.getAllByRole("link").map((a) => a.querySelector(".event-name").textContent)).toEqual(["Early Film", "Tosca"]);

  rerender(<EventsSection events={events} day="2026-12-19" setDay={setDay} />);
  fireEvent.click(screen.getByRole("button", { name: "Show all days" }));
  expect(setDay).toHaveBeenCalledWith(null);
});

test("events without a date or time still show", () => {
  const tba = show("t", "Mystery Gig", "Club");
  tba.dates.start = {};
  render(<EventsSection events={[tba]} />);
  expect(screen.getByText("Date to be announced")).toBeInTheDocument();
  expect(screen.getByText("Time TBA")).toBeInTheDocument();
});
