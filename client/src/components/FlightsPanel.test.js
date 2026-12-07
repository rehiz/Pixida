import { render, screen, within, fireEvent } from "@testing-library/react";
import FlightsPanel, { formatDuration, cheapestPrice, allFlights } from "./FlightsPanel";

function leg(from, to, airline, dep, arr) {
  return { departure_airport: { id: from, time: dep }, arrival_airport: { id: to, time: arr }, airline, duration: 60 };
}

// Three options: a mid-price direct, a cheap one-stop, and an expensive fast direct
const outbound = {
  search_metadata: { google_flights_url: "https://flights.example" },
  best_flights: [
    { flights: [leg("ATH", "FCO", "Aegean", "2026-12-14 08:15", "2026-12-14 09:40")], price: 129, total_duration: 145 },
  ],
  other_flights: [
    {
      flights: [
        leg("ATH", "MUC", "Lufthansa", "2026-12-14 18:20", "2026-12-14 20:05"),
        leg("MUC", "FCO", "Lufthansa", "2026-12-14 22:10", "2026-12-15 00:15"),
      ],
      price: 59, total_duration: 415,
      layovers: [{ duration: 125, name: "Munich Airport" }],
    },
    { flights: [leg("ATH", "FCO", "ITA Airways", "2026-12-14 13:05", "2026-12-14 14:20")], price: 210, total_duration: 135 },
  ],
};

const airlines = () => screen.getAllByRole("article").map((a) => within(a).getByText(/^(Aegean|Lufthansa|ITA Airways)$/).textContent);

test("formatDuration prints hours and minutes compactly", () => {
  expect(formatDuration(45)).toBe("45m");
  expect(formatDuration(120)).toBe("2h");
  expect(formatDuration(145)).toBe("2h 25m");
});

test("cheapestPrice looks across best and other flights", () => {
  expect(allFlights(outbound)).toHaveLength(3);
  expect(cheapestPrice(outbound)).toBe(59);
  expect(cheapestPrice(null)).toBeNull();
  expect(cheapestPrice({ best_flights: [{ price: null }] })).toBeNull();
});

test("shows flights with Cheapest and Fastest badges and the overnight +1", () => {
  render(<FlightsPanel outbound={outbound} returnRequested={false} />);

  expect(screen.getByText("3 flights")).toBeInTheDocument();
  expect(screen.getByRole("tab", { name: /outbound/i })).toHaveTextContent("from €59");

  const [aegean, lufthansa, ita] = screen.getAllByRole("article");
  expect(within(lufthansa).getByText("Cheapest")).toBeInTheDocument();
  expect(within(lufthansa).getByText("+1")).toBeInTheDocument();
  expect(within(lufthansa).getByText(/1 stop · MUC/)).toBeInTheDocument();
  expect(within(ita).getByText("Fastest")).toBeInTheDocument();
  expect(within(aegean).queryByText("Cheapest")).not.toBeInTheDocument();
  expect(within(aegean).getByRole("link", { name: /view deal/i })).toHaveAttribute("href", "https://flights.example");
});

test("sorts by price and duration, and filters to direct flights", () => {
  render(<FlightsPanel outbound={outbound} returnRequested={false} />);

  fireEvent.click(screen.getByRole("button", { name: "Cheapest" }));
  expect(airlines()).toEqual(["Lufthansa", "Aegean", "ITA Airways"]);

  fireEvent.click(screen.getByRole("button", { name: "Fastest" }));
  expect(airlines()).toEqual(["ITA Airways", "Aegean", "Lufthansa"]);

  fireEvent.click(screen.getByRole("button", { name: "Direct only" }));
  expect(airlines()).toEqual(["ITA Airways", "Aegean"]);
  expect(screen.getByText("2 flights")).toBeInTheDocument();
});

test("details show each leg and the layover", () => {
  render(<FlightsPanel outbound={outbound} returnRequested={false} />);
  const lufthansa = screen.getAllByRole("article")[1];

  fireEvent.click(within(lufthansa).getByRole("button", { name: /details/i }));
  expect(within(lufthansa).getByText(/2h 5m layover · Munich Airport/)).toBeInTheDocument();
});

test("the return tab is disabled without a return date and shows its error otherwise", () => {
  const { rerender } = render(<FlightsPanel outbound={outbound} returnRequested={false} />);
  expect(screen.getByRole("tab", { name: /return/i })).toBeDisabled();

  rerender(<FlightsPanel outbound={outbound} returnRequested error="No return flights found" />);
  fireEvent.click(screen.getByRole("tab", { name: /return/i }));
  expect(screen.getByText("No return flights found")).toBeInTheDocument();
});
