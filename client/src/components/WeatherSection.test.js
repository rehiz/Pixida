import { render, screen, fireEvent } from "@testing-library/react";
import WeatherSection, { tripDays } from "./WeatherSection";

test("tripDays covers the trip, up to a week", () => {
  expect(tripDays("2026-12-30", "2027-01-01")).toEqual(["2026-12-30", "2026-12-31", "2027-01-01"]);
  expect(tripDays("2026-12-01", "2026-12-31")).toHaveLength(7);
  expect(tripDays("2026-12-01", "")).toHaveLength(7);
});

test("days show without a forecast, count their events, and can be picked", () => {
  const setDay = vi.fn();
  const events = [{ id: "1", name: "Gig", dates: { start: { localDate: "2026-12-12" } } }];
  const props = { weather: { error: "No forecast" }, days: ["2026-12-11", "2026-12-12"], events, setDay };
  const { rerender } = render(<WeatherSection {...props} day={null} />);
  expect(screen.getByText("No forecast")).toBeInTheDocument();

  const saturday = screen.getByRole("button", { name: /Sat.*1 event/ });
  fireEvent.click(saturday);
  expect(setDay).toHaveBeenLastCalledWith("2026-12-12");

  rerender(<WeatherSection {...props} day="2026-12-12" />);
  expect(saturday).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(saturday);
  expect(setDay).toHaveBeenLastCalledWith(null);
});
