import express from "express";
import { protect} from "../middleware/auth.js";

const router = express.Router();

router.get("/search",protect,async (req, res) => {
  const q = String(req.query.q || "").trim();
  const country = String(req.query.country || "").trim().toUpperCase();
  if (q.length < 2 || q.length > 100 || !/^[A-Z]{2}$/.test(country)) return res.json([]);

  const url = new URL("https://secure.geonames.org/searchJSON");
  url.searchParams.set("name_startsWith", q);
  url.searchParams.set("country", country);
  url.searchParams.set("featureClass","P");   
  url.searchParams.set("maxRows", "10");
  url.searchParams.set("orderby", "population");
  url.searchParams.set("username", process.env.GEONAMES_USERNAME);

  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
    const data = await r.json();
    if (!data.geonames) return res.json([]);

    const cities = data.geonames.map(g => ({
      city: g.name,
      country: g.countryName,
      countryCode: g.countryCode,
      population: g.population,
    }));
    res.json(cities);
  } catch (err) {
    console.error("GeoNames error:",err);
    res.status(500).json({ message: "City lookup failed" });
  }
});

export default router;