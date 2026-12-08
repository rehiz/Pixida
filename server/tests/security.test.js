import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import User from "../models/Users.js";
import Review from "../models/Reviews.js";
import { startApp, USERS } from "./helpers.js";

let api;
before(async () => (api = await startApp()));
after(() => api.close());

test("login refuses MongoDB operators", async () => {
  const original = User.findOne;
  User.findOne = async () => assert.fail("reached the database");
  try {
    const res = await api.request("/api/users/login", {
      method: "POST",
      body: JSON.stringify({ email: { $regex: "^a" }, password: 1 }),
    });
    assert.equal(res.status, 400);
  } finally {
    User.findOne = original;
  }
});

test("a huge email is refused quickly", async () => {
  const start = Date.now();
  const res = await api.request("/api/users/register", {
    method: "POST",
    body: JSON.stringify({ username: "x", email: "a@" + ".".repeat(95000) + "@", password: "Secret!123" }),
  });
  assert.equal(res.status, 400);
  assert.ok(Date.now() - start < 1000);
});

test("errors don't reveal internals", async () => {
  const res = await api.request("/api/users/login", { method: "POST", body: "{bad" });
  assert.equal(res.status, 400);
  assert.deepEqual(await res.json(), { message: "Invalid request" });
});

test("security headers are set", async () => {
  const { headers } = await api.request("/api/users/me");
  assert.match(headers.get("content-security-policy"), /frame-ancestors 'none'/);
  assert.match(headers.get("content-security-policy"), /connect-src 'self' https:\/\/api\.open-meteo\.com https:\/\/api\.mymemory\.translated\.net/);
  assert.ok(headers.get("strict-transport-security"));
  assert.equal(headers.get("x-powered-by"), null);
});

test("cross-site writes are refused", async () => {
  // fetch() won't let a caller set Sec-Fetch-Site, so use http directly
  const http = await import("node:http");
  const { url } = await api.request("/api/users/me");
  const status = await new Promise((resolve, reject) => {
    http
      .request(new URL("/api/users/logout", url), { method: "POST", headers: { "Sec-Fetch-Site": "cross-site" } }, (r) => {
        r.resume();
        resolve(r.statusCode);
      })
      .on("error", reject)
      .end();
  });
  assert.equal(status, 403);
});

test("reviews don't expose author ids", () => {
  const review = new Review({ user: USERS.alice._id, username: "alice", country: "Italy", rating: 5, text: "Nice" });
  const json = JSON.parse(JSON.stringify(review));
  assert.equal(json.user, undefined);
  assert.equal(json.username, "alice");
});

// Keep last: it uses up this process's login attempts
test("repeated failed logins are blocked", async () => {
  const original = User.findOne;
  User.findOne = async () => null;
  try {
    let status;
    for (let i = 0; i < 11; i++) {
      const res = await api.request("/api/users/login", {
        method: "POST",
        body: JSON.stringify({ email: "x@y.com", password: "Wrong!123" }),
      });
      status = res.status;
    }
    assert.equal(status, 429);
  } finally {
    User.findOne = original;
  }
});
