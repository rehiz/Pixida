// Sights from free Wikimedia sources (no API key). Used when OpenTripMap returns nothing.
//
//   1. Wikidata query: well-known places with a photo and an English Wikipedia article
//      near the city centre, ranked by how many Wikipedia languages cover them.
//      Best results, but the public query service can be slow for very dense cities.
//   2. Wikipedia nearby search: the closest articles to the centre, kept if their
//      description looks like a sight and ranked by 30-day page views. Always fast.
//
// Returns the same shape as the OpenTripMap route: { xid, name, kind, rate, image, description, url }

const SPARQL = "https://query.wikidata.org/sparql";
const WIKIPEDIA = "https://en.wikipedia.org/w/api.php";
// Wikimedia asks automated clients to identify themselves
const HEADERS = { "User-Agent": "Pixida/1.0 (travel planner; educational project)" };

const MAX_RESULTS = 40;
const MIN_RESULTS = 6;          // fewer than this from Wikidata -> try Wikipedia as well
const SPARQL_TIMEOUT_MS = 30000;   // runs in the background, so it can take its time
const WIKI_TIMEOUT_MS = 10000;

// Words that mark something worth visiting (matched against Wikidata types / Wikipedia descriptions)
export const SIGHT_WORDS = new RegExp(
  [
    "museum", "gallery", "church", "cathedral", "basilica", "chapel", "abbey", "monastery", "convent",
    "synagogue", "mosque", "temple", "shrine", "palace", "castle", "fort\\b", "fortress", "citadel",
    "fortification", "monument", "memorial", "statue", "sculpture", "fountain", "obelisk", "\\barch\\b", "triumphal",
    "square", "plaza", "park\\b", "garden", "zoo\\b", "aquarium", "botanical", "beach", "viewpoint",
    "bridge", "tower", "gate\\b", "lighthouse", "archaeolog", "ruin", "ancient", "amphitheat",
    "theatre", "theater", "opera", "concert hall", "stadium", "historic house", "landmark",
    "world heritage", "tourist attraction", "canal\\b", "mausoleum", "cemetery", "villa\\b", "minoan",
  ].join("|"),
  "i"
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, { timeout, attempt = 0, ...options } = {}) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(timeout) });
  // Rate limited: wait as long as asked (capped) and retry once
  if (res.status === 429 && attempt < 1) {
    await sleep(Math.min(Number(res.headers.get("retry-after")) || 2, 5) * 1000);
    return getJson(url, { timeout, attempt: attempt + 1, ...options });
  }
  if (!res.ok) throw new Error(`${new URL(url).host} ${res.status}`);
  return res.json();
}

function wikiApi(params) {
  const qs = new URLSearchParams({ format: "json", formatversion: "2", ...params });
  return getJson(`${WIKIPEDIA}?${qs}`, { headers: HEADERS, timeout: WIKI_TIMEOUT_MS });
}

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

export function distanceKm(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

// Map a popularity score onto the 3–7 "rate" scale the client turns into 2–5 stars
export function rateFor(score, top) {
  return String(Math.round(3 + 4 * Math.sqrt(score / (top || 1))));
}

// City centre from its Wikipedia article. Airports can be far out (Rome Fiumicino is ~25 km),
// so this matters; falls back to the airport if the article is missing or implausibly far.
async function cityCentre(city, airport) {
  try {
    const data = await wikiApi({ action: "query", titles: city, redirects: "1", prop: "coordinates" });
    const c = data.query?.pages?.[0]?.coordinates?.[0];
    if (c && distanceKm(c, airport) < 80) return { lat: c.lat, lon: c.lon };
  } catch {
    // use the airport below
  }
  return airport;
}

// ---------- 1. Wikidata ----------

function sparqlQuery({ lat, lon }) {
  // The inner query picks the best-known places first; names and types are only
  // looked up for those.
  return `
SELECT ?item ?itemLabel ?itemDescription ?image ?sitelinks ?article
       (GROUP_CONCAT(DISTINCT ?typeLabel; separator="|") AS ?types)
WHERE {
  {
    SELECT ?item (MAX(?links) AS ?sitelinks) (SAMPLE(?img) AS ?image) WHERE {
      SERVICE wikibase:around {
        ?item wdt:P625 ?loc.
        bd:serviceParam wikibase:center "Point(${lon} ${lat})"^^geo:wktLiteral;
                        wikibase:radius "5".
      }
      ?item wikibase:sitelinks ?links. FILTER(?links >= 8)
      ?item wdt:P18 ?img.
    }
    GROUP BY ?item
    ORDER BY DESC(?sitelinks)
    LIMIT 150
  }
  ?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>.
  OPTIONAL { ?item wdt:P31 ?type. ?type rdfs:label ?typeLabel. FILTER(LANG(?typeLabel) = "en") }
  SERVICE wikibase:label {
    bd:serviceParam wikibase:language "en".
    ?item rdfs:label ?itemLabel.
    ?item schema:description ?itemDescription.
  }
}
GROUP BY ?item ?itemLabel ?itemDescription ?image ?sitelinks ?article
ORDER BY DESC(?sitelinks)`;
}

async function fromWikidata(centre) {
  const data = await getJson(`${SPARQL}?format=json&query=${encodeURIComponent(sparqlQuery(centre))}`, {
    headers: { ...HEADERS, Accept: "application/sparql-results+json" },
    timeout: SPARQL_TIMEOUT_MS,
  });

  const seen = new Set();
  const picked = [];
  for (const b of data.results?.bindings || []) {
    const id = b.item.value.split("/").pop();
    if (seen.has(id)) continue;
    const kind = (b.types?.value || "").split("|").find((t) => SIGHT_WORDS.test(t));
    if (!kind) continue;                       // stations, districts, companies, events…
    seen.add(id);
    picked.push({ id, b, kind, score: Number(b.sitelinks.value) });
    if (picked.length === MAX_RESULTS) break;
  }

  const top = picked[0]?.score;
  return picked.map(({ id, b, kind, score }) => ({
    xid: `wd-${id}`,
    name: b.itemLabel.value,
    kind,
    rate: rateFor(score, top),
    // Special:FilePath serves a resized copy when given a width
    image: b.image.value.replace(/^http:/, "https:") + "?width=640",
    description: b.itemDescription?.value || kind,
    url: b.article.value,
  }));
}

// ---------- 2. Wikipedia nearby ----------

async function fromWikipedia(centre, city) {
  const geo = await wikiApi({
    action: "query",
    list: "geosearch",
    gscoord: `${centre.lat}|${centre.lon}`,
    gsradius: "10000",
    gslimit: "200",
  });
  const ids = (geo.query?.geosearch || []).map((g) => g.pageid);

  // Description, photo and page views, two batches at a time (Wikipedia limits bursts).
  // A rate-limited batch is skipped rather than failing the whole list.
  const fetchBatch = (batch) =>
    wikiApi({
      action: "query",
      pageids: batch.join("|"),
      prop: "description|pageimages|pageviews",
      piprop: "thumbnail",
      pithumbsize: "640",
      pilimit: "50",
      pvipdays: "30",
    })
      .then((d) => d.query?.pages || [])
      .catch((err) => {
        console.log("Wikipedia batch skipped:", err.message);
        return [];
      });

  const pages = [];
  const batches = chunk(ids, 50);
  for (let i = 0; i < batches.length; i += 2) {
    const results = await Promise.all(batches.slice(i, i + 2).map(fetchBatch));
    pages.push(...results.flat());
  }

  const ranked = pages
    .filter((p) => p.thumbnail?.source && p.description && SIGHT_WORDS.test(p.description))
    .filter((p) => p.title.toLowerCase() !== city.toLowerCase())
    .map((p) => ({ ...p, score: Object.values(p.pageviews || {}).reduce((s, v) => s + (v || 0), 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS);

  const top = ranked[0]?.score;
  return ranked.map((p) => ({
    xid: `wp-${p.pageid}`,
    // "Oude Kerk, Amsterdam" -> "Oude Kerk", "National Monument (Amsterdam)" -> "National Monument"
    name: p.title.replace(/,\s*[^,]+$/, "").replace(/\s*\([^)]*\)$/, ""),
    kind: p.description,
    rate: rateFor(p.score, top),
    image: p.thumbnail.source,
    description: p.description,
    url: `https://en.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`,
  }));
}

// ---------- Entry point ----------

// Returns quickly with the Wikipedia list. Wikidata (better ranking, but slow for big
// cities) runs alongside it; `better` resolves to its list if that turns out usable,
// so the caller can upgrade its cache for the next search.
export async function openSights(city, airportLat, airportLon) {
  const centre = await cityCentre(city, { lat: Number(airportLat), lon: Number(airportLon) });

  let wikidataDone = null;
  const wikidata = fromWikidata(centre)
    .then((list) => (wikidataDone = list))
    .catch((err) => {
      console.log("Wikidata sights:", err.message);
      return (wikidataDone = []);
    });

  const wikipedia = await fromWikipedia(centre, city).catch((err) => {
    console.log("Wikipedia sights:", err.message);
    return [];
  });

  // Wikidata already finished with a good list: use it straight away
  if (wikidataDone && wikidataDone.length >= MIN_RESULTS) return { sights: wikidataDone, better: null };

  // Nothing from Wikipedia: wait for Wikidata instead
  if (wikipedia.length === 0) return { sights: await wikidata, better: null };

  const better = wikidata.then((list) => (list.length >= MIN_RESULTS ? list : null));
  return { sights: wikipedia, better };
}
