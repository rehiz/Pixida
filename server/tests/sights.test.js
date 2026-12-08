import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { openSights, SIGHT_WORDS, distanceKm, rateFor } from "../routes/openSights.js";

const realFetch = globalThis.fetch;
afterEach(() => (globalThis.fetch = realFetch));

const json = (body, status = 200) => new Response(JSON.stringify(body), { status });

test("distanceKm matches known distances", () => {
  // Athens airport to Athens centre is roughly 20 km
  const km = distanceKm({ lat: 37.9364, lon: 23.9445 }, { lat: 37.9838, lon: 23.7275 });
  assert.ok(km > 18 && km < 22, `got ${km}`);
  assert.equal(distanceKm({ lat: 1, lon: 1 }, { lat: 1, lon: 1 }), 0);
});

test("rateFor maps popularity onto the 3-7 rate scale", () => {
  assert.equal(rateFor(1000, 1000), "7");
  assert.equal(rateFor(0, 1000), "3");
  assert.equal(rateFor(250, 1000), "5");
});

test("SIGHT_WORDS keeps places worth visiting and skips everything else", () => {
  for (const d of ["Art museum in Rome", "Gothic cathedral", "Public square in Amsterdam", "Minoan palace"]) {
    assert.match(d, SIGHT_WORDS);
  }
  for (const d of ["Railway station in Rome", "Football club", "Dutch politician", "Fortune 500 company"]) {
    assert.doesNotMatch(d, SIGHT_WORDS);
  }
});

test("openSights ranks Wikipedia places by page views and filters out non-sights", async () => {
  const pages = [
    { pageid: 1, title: "Colosseum", description: "Ancient amphitheatre in Rome", views: 9000 },
    { pageid: 2, title: "Roma Termini railway station", description: "Railway station in Rome", views: 20000 },
    { pageid: 3, title: "Pantheon, Rome", description: "Ancient Roman temple", views: 6000 },
    { pageid: 4, title: "Rome", description: "Capital city of Italy and ancient temple city", views: 50000 },
    { pageid: 5, title: "Trevi Fountain", description: "Fountain in Rome", views: 7000, noImage: true },
  ];

  globalThis.fetch = async (url) => {
    url = new URL(url);
    if (url.host === "query.wikidata.org") throw new Error("offline");
    const p = url.searchParams;
    if (p.get("prop") === "coordinates") {
      return json({ query: { pages: [{ coordinates: [{ lat: 41.8933, lon: 12.4829 }] }] } });
    }
    if (p.get("list") === "geosearch") {
      return json({ query: { geosearch: pages.map((x) => ({ pageid: x.pageid })) } });
    }
    return json({
      query: {
        pages: pages.map((x) => ({
          pageid: x.pageid,
          title: x.title,
          description: x.description,
          thumbnail: x.noImage ? undefined : { source: `https://img/${x.pageid}.jpg` },
          pageviews: { "2026-12-01": x.views / 2, "2026-12-02": x.views / 2 },
        })),
      },
    });
  };

  const { sights } = await openSights("Rome", 41.8003, 12.2389);

  // station (not a sight), the city's own article and the page without a photo are dropped
  assert.deepEqual(sights.map((s) => s.name), ["Colosseum", "Pantheon"]);
  assert.equal(sights[0].rate, "7");
  assert.equal(sights[0].url, "https://en.wikipedia.org/wiki/Colosseum");
  assert.equal(sights[1].url, "https://en.wikipedia.org/wiki/Pantheon%2C_Rome");
});

test("fixWikimediaUrl asks for a small standard thumbnail", async () => {
  const { fixWikimediaUrl } = await import("../routes/siteseeing.js");
  const thumb = "https://upload.wikimedia.org/wikipedia/commons/thumb/d/de";
  assert.equal(fixWikimediaUrl(`${thumb}/A_20px-b.jpg/400px-A_20px-b.jpg`), `${thumb}/A_20px-b.jpg/330px-A_20px-b.jpg`);
  assert.equal(fixWikimediaUrl(`${thumb}/A.tif/lossy-page1-400px-A.tif.jpg`), `${thumb}/A.tif/lossy-page1-330px-A.tif.jpg`);
  assert.equal(fixWikimediaUrl("https://img/1.jpg"), "https://img/1.jpg");
  assert.equal(fixWikimediaUrl(undefined), undefined);
});
