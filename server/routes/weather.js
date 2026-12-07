import express from "express";
import { isDate } from "../middleware/validate.js";
import {CityToCode} from "./flights.js";
import {protect} from "../middleware/auth.js"
const router = express.Router();


const {cityTocode,codeToinfo} = CityToCode();

// GET method for forecast given the countrycode,date and return date
router.get("/searchweather/:codeTo/:date/:returndate",protect,async (req, res) => {
    const {codeTo,date,returndate} = req.params; 
    const info = /^[A-Z]{3}$/.test(codeTo) && codeToinfo[codeTo];
    if (!info) return res.status(404).json({ message: "Unknown code" });
    if (!isDate(date) || !isDate(returndate)) return res.status(400).json({ message: "Invalid date format" });
    const weather_res = await fetch(`https://api.open-meteo.com/v1/forecast`
    + `?latitude=${info.lat}&longitude=${info.lon}`
    + `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode`
    + `&start_date=${date}&end_date=${returndate}`
    + `&timezone=auto`, { signal: AbortSignal.timeout(10000) });
    if(!weather_res.ok){
        return res.status(502).json({ message: "Error fetching" });
    }
    const data = await weather_res.json();
    res.json(data);
});



export default router;
