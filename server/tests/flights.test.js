import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { startApp, USERS } from "./helpers.js";

let api;
before(async () => (api = await startApp()));
after(() => api.close());

test("airport autocomplete matches by city name and IATA code", async () => {
  const byCity = await (await api.request("/api/flights/search?q=heraklion", { user: USERS.alice })).json();
  assert.ok(byCity.some((a) => a.code === "HER"));

  const byCode = await (await api.request("/api/flights/search?q=fco", { user: USERS.alice })).json();
  assert.equal(byCode[0].code, "FCO");
  assert.equal(byCode[0].city, "rome");
});

test("airport autocomplete returns at most 10 results", async () => {
  const res = await api.request("/api/flights/search?q=s", { user: USERS.alice });
  assert.ok((await res.json()).length <= 10);
});

test("flight search needs a login and rejects extra API parameters", async () => {
  assert.equal((await api.request("/api/flights?from=ATH&to=FCO&date=2026-12-14")).status, 401);
  const injected = await api.request("/api/flights?from=ATH%26engine%3Dx&to=FCO&date=2026-12-14", { user: USERS.alice });
  assert.equal(injected.status, 400);
});

test("flight search validates its parameters", async () => {
  assert.equal((await api.request("/api/flights?from=ATH&to=FCO", { user: USERS.alice })).status, 400);
  assert.equal((await api.request("/api/flights?from=ATH&to=FCO&date=14-12-2026", { user: USERS.alice })).status, 400);
});

test("sights reject malformed and unknown airport codes", async () => {
  assert.equal((await api.request("/api/siteseeing/ams", { user: USERS.alice })).status, 400);
  assert.equal((await api.request("/api/siteseeing/ZZZ", { user: USERS.alice })).status, 404);
});
