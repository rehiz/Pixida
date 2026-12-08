import { render, screen, fireEvent, within } from "@testing-library/react";
import Calendar from "./Calendar";

vi.mock("../ProtectedRoute.js", () => ({ useCurrentUser: () => ({ username: "alice" }) }));
vi.mock("../components/Navbar.js", () => ({ default: () => null }));

const now = new Date();
const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const inDays = (n) => key(new Date(now.getFullYear(), now.getMonth(), now.getDate() + n));
const ok = (data) => Promise.resolve({ ok: true, status: 200, json: async () => data });

beforeEach(() => { globalThis.fetch = vi.fn(); });

test("lists upcoming notes in date order, without past ones", async () => {
  fetch.mockReturnValue(ok([{ date: inDays(40), text: "Later" }, { date: inDays(-3), text: "Past" }, { date: inDays(0), text: "Now" }]));
  render(<Calendar />);
  const list = within(screen.getByRole("complementary"));
  expect(await list.findByText("Today")).toBeInTheDocument();
  expect(list.getAllByRole("button").map((b) => b.querySelector(".upcoming_text").textContent)).toEqual(["Now", "Later"]);
});

test("a failed save keeps the note open, and deleting asks first", async () => {
  fetch.mockReturnValue(ok([{ date: inDays(1), text: "Fly" }]));
  render(<Calendar />);
  fireEvent.click(await within(screen.getByRole("complementary")).findByRole("button"));

  fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  fireEvent.change(screen.getByLabelText("Note"), { target: { value: "Fly early" } });
  fireEvent.click(screen.getByText("Save note"));
  expect(await screen.findByRole("alert")).toHaveTextContent("Can't reach Pixida");
  expect(screen.getByLabelText("Note")).toHaveValue("Fly early");

  fireEvent.click(screen.getByText("Delete note"));
  expect(fetch).not.toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ method: "DELETE" }));
  fetch.mockReturnValue(ok({}));
  fireEvent.click(screen.getByText("Delete"));
  expect(await screen.findByText("Nothing planned yet")).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("days can't be opened when the notes didn't load, so none are overwritten", async () => {
  fetch.mockRejectedValue(new TypeError("Failed to fetch"));
  render(<Calendar />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Can't reach Pixida");
  expect(screen.getByRole("button", { name: "15" })).toBeDisabled();
});
