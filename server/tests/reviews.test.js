import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import Review from "../models/Reviews.js";
import { startApp, USERS } from "./helpers.js";

let api;
before(async () => (api = await startApp()));
after(() => api.close());

const post = (body) =>
  api.request("/api/reviews", { method: "POST", user: USERS.alice, body: JSON.stringify(body) });

test("a review needs a country, a rating and text", async () => {
  const res = await post({ country: "Italy", rating: 4 });
  assert.equal(res.status, 400);
});

test("a rating outside 1-5 is rejected", async () => {
  for (const rating of [0, 6]) {
    const res = await post({ country: "Italy", rating, text: "Nice" });
    assert.equal(res.status, 400);
  }
});

test("only the author or an admin can delete a review", async () => {
  let deleted = 0;
  const originalFindById = Review.findById;
  Review.findById = async () => ({ user: USERS.alice._id, deleteOne: async () => deleted++ });
  try {
    const del = (user) => api.request("/api/reviews/r1", { method: "DELETE", user });

    assert.equal((await del(USERS.bob)).status, 403);
    assert.equal(deleted, 0);

    assert.equal((await del(USERS.alice)).status, 200);
    assert.equal((await del(USERS.admin)).status, 200);
    assert.equal(deleted, 2);
  } finally {
    Review.findById = originalFindById;
  }
});
