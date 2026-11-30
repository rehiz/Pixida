import  express  from "express";
import {protect} from "../middleware/auth.js"
import {CityToCode} from "./flights.js"
const router = express.Router();

const {cityTocode,codeToinfo} = CityToCode();

router.get("/:code/:startDate/:endDate",protect,async(req,res)=>{
  const {code,startDate,endDate} = req.params;
  const info = codeToinfo[code];
  if (!info) return res.status(404).json({message:"Unknown code"});

  const dateRe = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRe.test(startDate) || !dateRe.test(endDate)) {
    return res.status(400).json({message:"Invalid date format"});
  }

  try {
    const event_res = await fetch(
      `https://app.ticketmaster.com/discovery/v2/events.json` +
      `?latlong=${info.lat},${info.lon}` +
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
  } catch (err) {
    console.log("Events error:", err.message);
    res.status(502).json({message:"Events service unavailable"});
  }
});

export default router;