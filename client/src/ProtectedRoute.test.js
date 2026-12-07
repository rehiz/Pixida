import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute, { useCurrentUser } from "./ProtectedRoute";
import { getMe } from "./api";

vi.mock("./api", () => ({ getMe: vi.fn() }));

function WhoAmI() {
  const user = useCurrentUser();
  return <p>Signed in as {user.username}</p>;
}

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<p>Login page</p>} />
        <Route path="/calendar" element={<ProtectedRoute><WhoAmI /></ProtectedRoute>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  getMe.mockReset();
});

test("opening a page directly while logged in provides the user to it", async () => {
  getMe.mockResolvedValue({ username: "alice", role: "user" });

  renderAt("/calendar");
  expect(await screen.findByText("Signed in as alice")).toBeInTheDocument();
});

test("without a valid session it redirects to the login page", async () => {
  getMe.mockRejectedValue(new Error("Not authorized"));

  renderAt("/calendar");
  expect(await screen.findByText("Login page")).toBeInTheDocument();
});
