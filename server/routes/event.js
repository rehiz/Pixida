import  express  from "express";
import {protect} from "../middleware/auth.js"
import {CityToCode} from "./flights.js"
const router = express.Router();

const {cityTocode,codeToinfo} = CityToCode();

router.get("/:code/:startDate/:endDate",protect,async(req,res)=>{
  const {code,startDate,endDate} = req.params;
  const lat = codeToinfo[code].lat;
  const lon = codeToinfo[code].lon;
  const event_res = await fetch(
    `https://app.ticketmaster.com/discovery/v2/events.json` +
    `?latlong=${lat},${lon}` +
    `&radius=50&unit=km` +
    `&startDateTime=${startDate}T00:00:00Z` +
    `&endDateTime=${endDate}T23:59:59Z` +
    `&size=50` +
    `&sort=relevance,desc`+
    `&apikey=${process.env.TM_KEY}`
  );

  if(!event_res.ok){
    return res.status(502).json({message:"Ticketmaster error"});
  }
  const event_data = await event_res.json();
 
  const events = event_data._embedded?.events || [];
  res.json(events);
});

export default router;