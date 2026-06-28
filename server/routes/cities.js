import express from "express";
import { protect} from "../middleware/auth.js";

const router = express.Router();

router.get("/search",protect,async (req, res) => {
  const q = (req.query.q || "").trim();
  const country = (req.query.country || "").trim().toUpperCase();
  if (q.length < 2 || !country) return res.json([]);

  const url = new URL("http://api.geonames.org/searchJSON");
  url.searchParams.set("name_startsWith", q);
  url.searchParams.set("country", country);
  url.searchParams.set("featureClass","P");   
  url.searchParams.set("maxRows", "10");
  url.searchParams.set("orderby", "population");
  url.searchParams.set("username", process.env.GEONAMES_USERNAME);

  try {
    const r = await fetch(url);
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