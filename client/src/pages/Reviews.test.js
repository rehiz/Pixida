import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Reviews from "./Reviews";

vi.mock("../ProtectedRoute.js", () => ({ useCurrentUser: () => ({ username: "alice" }) }));
vi.mock("../components/Navbar.js", () => ({ default: () => null }));
vi.mock("react-simple-star-rating", () => ({
  Rating: ({ readonly, onClick }) => readonly ? null : <button type="button" onClick={() => onClick(4)}>4 stars</button>,
}));
vi.mock("../components/PlacePicker.js", () => ({
  default: ({ placeholder, onChange }) => <button type="button" onClick={() => onChange({ value: "PT", label: "Portugal" }, null)}>{placeholder}</button>,
}));

const ok = (data) => Promise.resolve({ ok: true, status: 200, json: async () => data });
const mine = { _id: "1", username: "alice", country: "Italy", city: "Rome", rating: 5, text: "Lovely", createdAt: "2026-11-12T10:00:00Z" };

beforeEach(() => {
  globalThis.fetch = vi.fn(() => ok([mine]));
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});

test("a review that fails to post says why and keeps the text, then shows in the list", async () => {
  render(<Reviews />);
  await screen.findByRole("heading", { name: "Rome, Italy" });
  fireEvent.click(screen.getByText("Write a review", { selector: "button" }));
  fireEvent.change(screen.getByLabelText("Your review"), { target: { value: "Steep hills" } });

  fireEvent.click(screen.getByText("Post review"));
  expect(screen.getByRole("alert")).toHaveTextContent("Choose a country");

  fireEvent.click(screen.getByText("Where did you go?"));
  fireEvent.click(screen.getByText("4 stars"));
  fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  fireEvent.click(screen.getByText("Post review"));
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Can't reach Pixida"));
  expect(screen.getByLabelText("Your review")).toHaveValue("Steep hills");

  fetch.mockReturnValueOnce(ok({ ...mine, _id: "2", country: "Portugal", city: null }));
  fireEvent.click(screen.getByText("Post review"));
  expect(await screen.findByRole("heading", { name: "Portugal" })).toBeInTheDocument();
  expect(JSON.parse(fetch.mock.lastCall[1].body)).toEqual({ country: "Portugal", city: null, rating: 4, text: "Steep hills" });
});

test("deleting a review asks first", async () => {
  render(<Reviews />);
  fireEvent.click(await screen.findByText("Delete"));
  expect(fetch).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByText("Delete"));
  await waitFor(() => expect(screen.queryByRole("heading", { name: "Rome, Italy" })).toBeNull());
});
