import express from "express";
import { CityToCode } from "./flights.js";
import { protect } from "../middleware/auth.js";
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

function fixWikimediaUrl(url) {
    if (!url) return url;
    // Convert: /commons/thumb/X/XX/FILE/300px-FILE  ?  /commons/X/XX/FILE
    return url.replace(/\/commons\/thumb\/(\w+\/\w+\/[^/]+)\/[^/]+$/, "/commons/$1");
  }
  

router.get("/:code",protect,async (req, res) => {
  const info = codeToinfo[req.params.code];
  if (!info) return res.status(404).json({ message: "Unknown code" });
  if (!/^[A-Z]{3}$/.test(req.params.code)) {
    return res.status(400).json({ message: "Invalid code" });
  }
  try {
    // City coords
    const geoRes = await fetch(
      `https://api.opentripmap.com/0.1/en/places/geoname?name=${encodeURIComponent(info.city)}&apikey=${process.env.OTM_KEY}`
    );
    const geo = await geoRes.json();
    if (geo.status !== "OK") return res.status(404).json({ message: "City not found" });

    
    const placesRes = await fetch(
      `https://api.opentripmap.com/0.1/en/places/radius?radius=50000&lon=${geo.lon}&lat=${geo.lat}&kinds=interesting_places&limit=500&rate=3&format=json&apikey=${process.env.OTM_KEY}`
    );
    const list = (await placesRes.json())
      .filter(s => s.name)
      .filter(s => parseInt(s.rate) >=5 )
      .sort((a, b) => parseInt(b.rate) - parseInt(a.rate))
      .slice(0,200);

    // Details ,4 at a time to stay under 5 req/sec
    const detailed = await fetchInBatches(list,4,async (s) => {
      const dr = await fetch(
        `https://api.opentripmap.com/0.1/en/places/xid/${s.xid}?apikey=${process.env.OTM_KEY}`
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
      const uniqueDetailed = detailed.filter(s => {
      if (!s.image) return false;            // delete items without images
      if (seenImages.has(s.image)) return false;
      seenImages.add(s.image);
      return true;
    });
    res.json(uniqueDetailed);
  } catch (err) {
    console.log("Sights error:", err.message);
    res.status(502).json({ message: "Sights service unavailable" });
  }
});

export default router;