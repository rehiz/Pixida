import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import LoginSignup from "./LoginSignup";

test("the suitcase packs, drops a sock on a wrong password, and closes before going home", async () => {
  let ok = false;
  vi.stubGlobal("fetch", async () => ({ ok, json: async () => ({ message: "Invalid email or password" }) }));
  const { container } = render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<LoginSignup />} />
        <Route path="/home" element={<p>Home page</p>} />
      </Routes>
    </MemoryRouter>
  );
  const packed = () => container.querySelectorAll(".packed").length;

  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.co" } });
  expect(packed()).toBe(1);
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret" } });
  expect(packed()).toBe(2);

  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  await screen.findByRole("alert");
  expect(container.querySelector(".case_sock")).toBeTruthy();

  ok = true;
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  await waitFor(() => expect(container.querySelector(".suitcase.closed")).toBeTruthy());
  expect(container.querySelector(".case_sock")).toBeNull();
  await screen.findByText("Home page", {}, { timeout: 2000 });
  vi.unstubAllGlobals();
});
