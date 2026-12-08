import { render, screen, fireEvent, act } from "@testing-library/react";
import { clearKept } from "../useKept.js";
import Home from "./Home";

vi.mock("../ProtectedRoute.js", () => ({ useCurrentUser: () => ({ username: "alice" }) }));
vi.mock("../components/Navbar.js", () => ({ default: () => null }));
vi.mock("../components/AiWidget.js", () => ({ default: () => null }));
vi.mock("../components/TranslateWidget.js", () => ({ default: () => null }));
vi.mock("../components/SearchForm.js", () => ({
  default: ({ from, setFrom, setTo, setDate, search }) => (
    <>
      <span data-testid="from">{from}</span>
      <button onClick={() => { setFrom("ATH"); setTo("FCO"); setDate("2099-01-01"); }}>fill</button>
      <button onClick={search}>search</button>
    </>
  ),
}));

test("results switch between Flights and Destination, and keep the flight filters", async () => {
  window.scrollTo = () => {};
  vi.stubGlobal("fetch", async (url) => ({
    ok: true,
    status: 200,
    json: async () => (url.startsWith("/api/flights") ? { best_flights: [], other_flights: [] } : []),
  }));
  render(<Home />);
  fireEvent.click(screen.getByText("fill"));
  fireEvent.click(screen.getByText("search"));

  const destination = await screen.findByRole("tab", { name: "Destination" });
  fireEvent.click(screen.getByRole("button", { name: "Direct only" }));
  expect(screen.queryByRole("heading", { name: /Weather/ })).toBeNull();

  fireEvent.click(destination);
  expect(screen.getByRole("heading", { name: /Weather/ })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Direct only" })).toBeNull();

  fireEvent.click(screen.getByRole("tab", { name: "Flights" }));
  expect(screen.getByRole("button", { name: "Direct only" }).className).toContain("active");

  // A new search opens on Flights
  fireEvent.click(destination);
  fireEvent.click(screen.getByText("search"));
  expect((await screen.findByRole("tab", { name: "Flights" })).getAttribute("aria-selected")).toBe("true");
  await screen.findByText("No flights found for this date");
  vi.unstubAllGlobals();
});

test("before a search, greets the user and shows an example for the chosen city", () => {
  render(<Home />);
  expect(screen.getByRole("heading", { name: "Where to next, alice?" })).toBeTruthy();
  expect(screen.getByText("Colosseum")).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: /Paris/ }));
  expect(screen.getByText("Example: Athens → Paris")).toBeTruthy();
  expect(screen.getByText("Louvre")).toBeTruthy();
  expect(screen.queryByText("Colosseum")).toBeNull();
});

test("a search without flights stays on the results, with the destination still there", async () => {
  window.scrollTo = () => {};
  vi.stubGlobal("fetch", async (url) => {
    const failed = url.startsWith("/api/flights");
    return { ok: !failed, status: failed ? 400 : 200, json: async () => (failed ? { message: "No flights found for this route and date" } : []) };
  });
  render(<Home />);
  fireEvent.click(screen.getByText("fill"));
  fireEvent.click(screen.getByText("search"));

  await screen.findByText(/^No flights from ATH to FCO on .*Try another date$/);
  expect(screen.queryByRole("status")).toBeNull();
  fireEvent.click(screen.getByRole("tab", { name: "Destination" }));
  expect(screen.getByRole("heading", { name: /Weather/ })).toBeTruthy();
  vi.unstubAllGlobals();
});

test("a search that can't reach the server says so instead of loading forever", async () => {
  window.scrollTo = () => {};
  vi.stubGlobal("fetch", async () => { throw new Error("offline"); });
  render(<Home />);
  fireEvent.click(screen.getByText("fill"));
  fireEvent.click(screen.getByText("search"));
  await screen.findByText(/Flight search isn't working right now/);
  vi.unstubAllGlobals();
});

// Flight answers wait until the test calls answer()
function slowFlights() {
  window.scrollTo = () => {};
  let answer;
  const flights = new Promise((resolve) => { answer = () => resolve({ ok: true, status: 200, json: async () => ({ best_flights: [], other_flights: [] }) }); });
  vi.stubGlobal("fetch", vi.fn(async (url) => url.startsWith("/api/flights") ? flights : { ok: true, status: 200, json: async () => [] }));
  return () => act(async () => answer());
}

test("leaving during a search and coming back shows its results, tab and filters, without searching again", async () => {
  const answer = slowFlights();
  const first = render(<Home />);
  fireEvent.click(screen.getByText("fill"));
  fireEvent.click(screen.getByText("search"));
  fireEvent.click(screen.getByRole("button", { name: "Direct only" }));
  fireEvent.click(screen.getByRole("tab", { name: "Destination" }));
  first.unmount();
  await answer();
  const calls = fetch.mock.calls.length;

  render(<Home />);
  expect(screen.getByTestId("from").textContent).toBe("ATH");
  expect(screen.getByRole("tab", { name: "Destination" }).getAttribute("aria-selected")).toBe("true");
  fireEvent.click(screen.getByRole("tab", { name: "Flights" }));
  expect(screen.queryByText(/Looking for flights/)).toBeNull();
  expect(screen.getByRole("button", { name: "Direct only" }).className).toContain("active");
  expect(fetch.mock.calls.length).toBe(calls);
  vi.unstubAllGlobals();
});

test("after starting over, a search that was still running doesn't come back", async () => {
  const answer = slowFlights();
  const first = render(<Home />);
  fireEvent.click(screen.getByText("fill"));
  fireEvent.click(screen.getByText("search"));
  clearKept();
  first.unmount();
  render(<Home />);
  await answer();
  expect(screen.getByRole("heading", { name: "Where to next, alice?" })).toBeTruthy();
  expect(screen.getByTestId("from").textContent).toBe("");
  vi.unstubAllGlobals();
});
