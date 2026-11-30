import express from "express";
import {CityToCode} from "./flights.js";
import {protect} from "../middleware/auth.js"
const router = express.Router();


const {cityTocode,codeToinfo} = CityToCode();

// GET method for forecast given the countrycode,date and return date
router.get("/searchweather/:codeTo/:date/:returndate",protect,async (req, res) => {
    const {codeTo,date,returndate} = req.params;
    const info = codeToinfo[codeTo];
    if (!info) return res.status(404).json({ message: "Unknown code" });

    const dateRe = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRe.test(date) || !dateRe.test(returndate)) {
        return res.status(400).json({ message: "Invalid date format" });
    }

    try {
        const weather_res = await fetch(`https://api.open-meteo.com/v1/forecast`
        + `?latitude=${info.lat}&longitude=${info.lon}`
        + `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode`
        + `&start_date=${date}&end_date=${returndate}`
        + `&timezone=auto`);
        if(!weather_res.ok){
            return res.status(502).json({ message: "Error fetching" });
        }
        const data = await weather_res.json();
        res.json(data);
    } catch (err) {
        console.log("Weather error:", err.message);
        res.status(502).json({ message: "Weather service unavailable" });
    }
});



export default router;
