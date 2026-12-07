import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/Users.js";
import Note from "../models/Calendar.js";
import Review from "../models/Reviews.js";
import Chat from "../models/Chat.js";
import { startApp, USERS } from "./helpers.js";

let api;
before(async () => (api = await startApp()));
after(() => api.close());

test("protected routes reject requests without a token", async () => {
  const res = await api.request("/api/notes");
  assert.equal(res.status, 401);
});

test("protected routes reject a token signed with another secret", async () => {
  const forged = jwt.sign({ id: USERS.alice._id, v: 0 }, "not-the-secret");
  const res = await api.request("/api/users/me", { headers: { Cookie: `pixida_token=${forged}` } });
  assert.equal(res.status, 401);
});

test("protected routes reject an expired token", async () => {
  const expired = jwt.sign({ id: USERS.alice._id, v: 0 }, process.env.JWT_SECRET, { expiresIn: -10 });
  const res = await api.request("/api/users/me", { headers: { Cookie: `pixida_token=${expired}` } });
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
    const body = await right.json();
    assert.equal(body.username, "alice");
    assert.equal(body.token, undefined);

    const setCookie = right.headers.get("set-cookie");
    assert.match(setCookie, /HttpOnly/);
    assert.match(setCookie, /SameSite=Strict/);
    const token = setCookie.match(/pixida_token=([^;]+)/)[1];
    assert.equal(jwt.verify(token, process.env.JWT_SECRET).id, USERS.alice._id);
  } finally {
    User.findOne = originalFindOne;
  }
});

test("a token from before the last logout, or of a deleted user, is rejected", async () => {
  for (const payload of [{ id: USERS.alice._id, v: -1 }, { id: USERS.alice._id }, { id: "64b000000000000000000009", v: 0 }]) {
    const token = jwt.sign(payload, process.env.JWT_SECRET);
    const res = await api.request("/api/users/me", { headers: { Cookie: `pixida_token=${token}` } });
    assert.equal(res.status, 401, JSON.stringify(payload));
  }
});

test("logout raises the token version and clears the cookie", async () => {
  const original = User.updateOne;
  let update;
  User.updateOne = async (_, u) => (update = u);
  try {
    const res = await api.request("/api/users/logout", { method: "POST", user: USERS.alice });
    assert.equal(res.status, 200);
    assert.deepEqual(update, { $inc: { tokenVersion: 1 } });
    assert.match(res.headers.get("set-cookie"), /pixida_token=;/);
  } finally {
    User.updateOne = original;
  }
});

test("deleting an account needs the password and removes only that user's data", async () => {
  const models = [Note, Review, Chat];
  const originals = [User.findOne, ...models.map((m) => m.deleteMany)];
  const filters = [];
  let deleted = 0;
  User.findOne = async () => ({
    _id: USERS.alice._id,
    matchPassword: async (p) => p === "Secret!123",
    deleteOne: async () => deleted++,
  });
  models.forEach((m) => (m.deleteMany = async (f) => filters.push(f)));
  try {
    const del = (password) =>
      api.request("/api/users/me", { method: "DELETE", user: USERS.alice, body: JSON.stringify({ password }) });
    assert.equal((await del("wrong")).status, 400);
    assert.equal(deleted + filters.length, 0);
    assert.equal((await del("Secret!123")).status, 200);
    assert.equal(deleted, 1);
    assert.deepEqual(filters, Array(3).fill({ user: USERS.alice._id }));
  } finally {
    User.findOne = originals[0];
    models.forEach((m, i) => (m.deleteMany = originals[i + 1]));
  }
});
