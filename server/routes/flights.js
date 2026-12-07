import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { protect } from "../middleware/auth.js";
import { flightLimit } from "../middleware/limits.js";
import { isDate } from "../middleware/validate.js";
const router = express.Router();


const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Save the info and keep a list of it for each country->code ,code->info
export  function CityToCode() {
  const file = path.join(__dirname, "airports.json");
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const cityTocode = {};
  const codeToinfo = {};
  for (const code in data) {
    const airport = data[code];
    if (!airport.city || !airport.iata) continue;
    const city = airport.city.toLowerCase();
    if (!cityTocode[city]) cityTocode[city] = [];
    cityTocode[city].push(airport.iata);
    codeToinfo[airport.iata] = {
      city,
      country:airport.country,
      airport:airport.name,
      state: airport.country === "US" ? airport.state : undefined,
      lat: airport.lat,   
      lon: airport.lon,
    };
    
  }
  return {cityTocode,codeToinfo};
}


const {cityTocode,codeToinfo} = CityToCode();

// Pre-build a flat list once, used by /search
const airportList = [];
for (const city in cityTocode) {
  for (const code of cityTocode[city]) {
    const info = codeToinfo[code];
    airportList.push({
      city,
      code,
      country:info.country,
      airport:info.airport,
      lat:info.lat,
      lon:info.lon,
      state:info.state});
  }
}

router.get("/search",protect,async (req,res) => {
  const q = String(req.query.q || "").toLowerCase().trim();
  if (!q) return res.json([]);

  const matches = airportList
    .filter(a => a.city.startsWith(q) || a.code.toLowerCase().startsWith(q))
    .slice(0, 10);

  res.json(matches);
});

// GET method that gives us all the flights available given the countries and the date(s)
router.get("/", protect, flightLimit, async (req, res) => {
  const { from, to, date } = req.query;

  if (!from || !to || !date) {
    return res.status(400).json({ message: "Please provide from, to and date" });
  }

  if (!isDate(date)) {
    return res.status(400).json({ message: "Invalid date format" });
  }

  if (!/^[A-Z]{3}$/i.test(from) || !/^[A-Z]{3}$/i.test(to)) {
    return res.status(400).json({ message: "Please pick both airports from the list" });
  }

  try {
    const url = `https://serpapi.com/search.json?engine=google_flights&departure_id=${String(from).toUpperCase()}&arrival_id=${String(to).toUpperCase()}&outbound_date=${date}&type=2&api_key=${process.env.SERPAPI_KEY}`;

    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    const data = await response.json();
    if (data.error) {
      console.log(data.error);
      let message = "No flights found for this route and date";
      if (data.error.toLowerCase().includes("past")) {
        message = "Please provide a future date";
      }
      return res.status(400).json({ message });
    }

    res.status(200).json(data);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server Error" });
  }
});

export default router;
