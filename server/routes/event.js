import  express  from "express";
import {protect} from "../middleware/auth.js"
import { isDate } from "../middleware/validate.js";
import {CityToCode} from "./flights.js"
const router = express.Router();

const {cityTocode,codeToinfo} = CityToCode();

router.get("/:code/:startDate/:endDate",protect,async(req,res)=>{
  const {code,startDate,endDate} = req.params;
  const info = /^[A-Z]{3}$/.test(code) && codeToinfo[code];
  if (!info) return res.status(404).json({ message: "Unknown code" });
  if (!isDate(startDate) || !isDate(endDate)) return res.status(400).json({ message: "Invalid date format" });
  const { lat, lon } = info;
  const event_res = await fetch(
    `https://app.ticketmaster.com/discovery/v2/events.json` +
    `?latlong=${lat},${lon}` +
    `&radius=50&unit=km` +
    `&startDateTime=${startDate}T00:00:00Z` +
    `&endDateTime=${endDate}T23:59:59Z` +
    `&size=50` +
    `&sort=relevance,desc`+
    `&apikey=${process.env.TM_KEY}`,
    { signal: AbortSignal.timeout(10000) }
  );

  if(!event_res.ok){
    return res.status(502).json({message:"Ticketmaster error"});
  }
  const event_data = await event_res.json();
 
  const events = event_data._embedded?.events || [];
  res.json(events);
});

export default router;