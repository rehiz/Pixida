import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute, { useCurrentUser } from "./ProtectedRoute";
import { getMe } from "./api";

jest.mock("./api", () => ({ getMe: jest.fn() }));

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
  localStorage.clear();
  getMe.mockReset();
});

test("opening a page directly with a valid token provides the user to it", async () => {
  localStorage.setItem("token", "valid");
  getMe.mockResolvedValue({ username: "alice", role: "user" });

  renderAt("/calendar");
  expect(await screen.findByText("Signed in as alice")).toBeInTheDocument();
  expect(getMe).toHaveBeenCalledWith("valid");
});

test("without a token it redirects to the login page", async () => {
  renderAt("/calendar");
  expect(await screen.findByText("Login page")).toBeInTheDocument();
  expect(getMe).not.toHaveBeenCalled();
});

test("an expired token is removed and redirects to the login page", async () => {
  localStorage.setItem("token", "expired");
  getMe.mockRejectedValue(new Error("Not authorized"));

  renderAt("/calendar");
  expect(await screen.findByText("Login page")).toBeInTheDocument();
  expect(localStorage.getItem("token")).toBeNull();
});
