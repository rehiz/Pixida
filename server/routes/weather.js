import express from "express";
import {CityToCode} from "./flights.js";
import {protect} from "../middleware/auth.js"
const router = express.Router();

const {codeToinfo} = CityToCode();

// GET the coordinates of an airport, the browser asks Open-Meteo for the forecast itself
router.get("/:codeTo",protect,(req, res) => {
    const {codeTo} = req.params; 
    const info = /^[A-Z]{3}$/.test(codeTo) && codeToinfo[codeTo];
    if (!info) return res.status(404).json({ message: "Unknown code" });
    res.json({ lat: info.lat, lon: info.lon });
});

export default router;
