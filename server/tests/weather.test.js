import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, USERS } from "./helpers.js";

let api;
before(async () => (api = await startApp()));
after(() => api.close());

test("weather gives the airport's coordinates to logged-in users only", async () => {
  assert.equal((await api.request("/api/weather/FCO")).status, 401);
  assert.equal((await api.request("/api/weather/constructor", { user: USERS.alice })).status, 404);
  const { lat, lon } = await (await api.request("/api/weather/FCO", { user: USERS.alice })).json();
  assert.ok(Math.abs(lat - 41.8) < 0.5 && Math.abs(lon - 12.25) < 0.5);
});
