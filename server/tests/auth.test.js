import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/Users.js";
import { startApp, USERS } from "./helpers.js";

let api;
before(async () => (api = await startApp()));
after(() => api.close());

test("protected routes reject requests without a token", async () => {
  const res = await api.request("/api/notes");
  assert.equal(res.status, 401);
});

test("protected routes reject a token signed with another secret", async () => {
  const forged = jwt.sign({ id: USERS.alice._id }, "not-the-secret");
  const res = await api.request("/api/users/me", { headers: { Authorization: `Bearer ${forged}` } });
  assert.equal(res.status, 401);
});

test("protected routes reject an expired token", async () => {
  const expired = jwt.sign({ id: USERS.alice._id }, process.env.JWT_SECRET, { expiresIn: -10 });
  const res = await api.request("/api/users/me", { headers: { Authorization: `Bearer ${expired}` } });
  assert.equal(res.status, 401);
});

test("/api/users/me returns the logged-in user", async () => {
  const res = await api.request("/api/users/me", { user: USERS.alice });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.username, "alice");
});

test("register validates email and password rules before touching the database", async () => {
  const cases = [
    [{ username: "x", email: "x@y.com" }, /fill all the fields/],
    [{ username: "x", email: "not-an-email", password: "Secret!123" }, /valid email/],
    [{ username: "x", email: "x@y.com", password: "secret!123" }, /capital letter/],
    [{ username: "x", email: "x@y.com", password: "Secret123" }, /special character/],
    [{ username: "x", email: "x@y.com", password: "Se!1" }, /at least 8/],
  ];
  for (const [body, message] of cases) {
    const res = await api.request("/api/users/register", { method: "POST", body: JSON.stringify(body) });
    assert.equal(res.status, 400, JSON.stringify(body));
    assert.match((await res.json()).message, message);
  }
});

test("login checks the hashed password and returns a working token", async () => {
  const hash = await bcrypt.hash("Secret!123", 4);
  const stored = new User({ ...USERS.alice, email: "alice@example.com", password: hash });
  const originalFindOne = User.findOne;
  User.findOne = async ({ email }) => (email === "alice@example.com" ? stored : null);
  try {
    const login = (password) =>
      api.request("/api/users/login", {
        method: "POST",
        body: JSON.stringify({ email: "alice@example.com", password }),
      });

    const wrong = await login("Wrong!123");
    assert.equal(wrong.status, 400);

    const right = await login("Secret!123");
    assert.equal(right.status, 200);
    const { token, username } = await right.json();
    assert.equal(username, "alice");
    assert.equal(jwt.verify(token, process.env.JWT_SECRET).id, USERS.alice._id);
  } finally {
    User.findOne = originalFindOne;
  }
});
