import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { CityToCode } from "./flights.js";
import { protect } from "../middleware/auth.js";
import { openSights } from "./openSights.js";
const router = express.Router();
const { codeToinfo } = CityToCode();

async function fetchInBatches(items, batchSize, fn) {
  const results = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    results.push(...(await Promise.all(batch.map(fn))));
  }
  return results;
}

// Wikimedia refuses thumbnails in non-standard widths such as 400px; 330px is standard and
// sharp at the size of a sight card. The originals can be tens of megabytes.
export function fixWikimediaUrl(url) {
  return url?.replace(/(\/commons\/thumb\/.+[/-])\d+px-/, "$1330px-");
}

// Sights from OpenTripMap. Returns [] when the service gives nothing usable
// (it has started answering with NOT_FOUND / {} for every city).
async function openTripMapSights(info) {
  const geoRes = await fetch(
    `https://api.opentripmap.com/0.1/en/places/geoname?name=${encodeURIComponent(info.city)}&apikey=${process.env.OTM_KEY}`,
    { signal: AbortSignal.timeout(10000) }
  );
  const geo = await geoRes.json();
  if (geo.status !== "OK") return [];

  const placesRes = await fetch(
    `https://api.opentripmap.com/0.1/en/places/radius?radius=50000&lon=${geo.lon}&lat=${geo.lat}&kinds=interesting_places&limit=500&rate=3&format=json&apikey=${process.env.OTM_KEY}`,
    { signal: AbortSignal.timeout(10000) }
  );
  const places = await placesRes.json();
  if (!Array.isArray(places)) return [];

  const list = places
    .filter(s => s.name)
    .filter(s => parseInt(s.rate) >= 5)
    .sort((a, b) => parseInt(b.rate) - parseInt(a.rate))
    .slice(0, 200);

  // Details, 4 at a time to stay under 5 req/sec
  const detailed = await fetchInBatches(list, 4, async (s) => {
    const dr = await fetch(
      `https://api.opentripmap.com/0.1/en/places/xid/${s.xid}?apikey=${process.env.OTM_KEY}`,
    { signal: AbortSignal.timeout(10000) }
    );
    const d = await dr.json();
    return {
      xid: s.xid,
      name: s.name,
      kind: s.kinds?.split(",")[0].replaceAll("_", " "),
      rate: s.rate,
      image: fixWikimediaUrl(d.preview?.source),
      description: d.wikipedia_extracts?.text || d.info?.descr,
      url: d.wikipedia || d.url,
    };
  });

  const seenImages = new Set();
  return detailed.filter(s => {
    if (!s.image) return false;            // drop items without images
    if (seenImages.has(s.image)) return false;
    seenImages.add(s.image);
    return true;
  });
}

// Results per airport code, so repeated searches are instant.
// Kept in a file too, so restarting the server doesn't empty it.
const CACHE_MS = 24 * 60 * 60 * 1000;
const CACHE_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "../.cache/sights.json");
const cache = new Map();
try {
  for (const [code, entry] of Object.entries(JSON.parse(fs.readFileSync(CACHE_FILE, "utf8")))) {
    cache.set(code, entry);
  }
} catch {
  // no cache yet
}

let openTripMapDownUntil = 0;

function remember(code, sights) {
  cache.set(code, { at: Date.now(), sights });
  fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
  fs.writeFile(CACHE_FILE, JSON.stringify(Object.fromEntries(cache)), (err) => {
    if (err) console.log("Sights cache not saved:", err.message);
  });
}

router.get("/:code",protect,async (req, res) => {
  if (!/^[A-Z]{3}$/.test(req.params.code)) {
    return res.status(400).json({ message: "Invalid code" });
  }
  const info = codeToinfo[req.params.code];
  if (!info) return res.status(404).json({ message: "Unknown code" });

  const hit = cache.get(req.params.code);
  if (hit && Date.now() - hit.at < CACHE_MS) return res.json(hit.sights);

  let sights = [];
  let better = null;
  if (process.env.OTM_KEY && Date.now() > openTripMapDownUntil) {
    try {
      sights = await openTripMapSights(info);
    } catch (err) {
      console.log("OpenTripMap error:", err.message);
    }
    // Empty answer: assume the service is down and skip it for an hour
    if (sights.length === 0) openTripMapDownUntil = Date.now() + 60 * 60 * 1000;
  }

  if (sights.length === 0) {
    try {
      const result = await openSights(info.city, info.lat, info.lon);
      sights = result.sights;
      better = result.better;
    } catch (err) {
      console.log("Open sights error:", err.message);
      return res.status(502).json({ message: "Sights service unavailable" });
    }
  }

  if (sights.length > 0) remember(req.params.code, sights);
  // A better-ranked list may arrive later; it replaces this one for the next search
  better?.then((list) => list && remember(req.params.code, list));
  res.json(sights);
});

export default router;