import express from "express";
import { protect } from "../middleware/auth.js";
import { translateLimit } from "../middleware/limits.js";
import { isText } from "../middleware/validate.js";

const router = express.Router();

const isLang = (value) => typeof value === "string" && /^[a-z]{2,3}(-[a-z]{2,4})?$/i.test(value);

router.post("/",protect,translateLimit,async(req,res)=>{
    const {message,inputLang,outputLang} = req.body || {};
    if(!isText(message,300) || !isLang(inputLang) || !isLang(outputLang)){
        return res.status(400).json({ message: "Message error" });
    }

    const params = new URLSearchParams({ q: message, langpair: `${inputLang}|${outputLang}` });
    const translate_res = await fetch(`https://api.mymemory.translated.net/get?${params}`,
    { signal: AbortSignal.timeout(10000) });
    if(!translate_res.ok){
        return res.status(502).json({message:"Translate error"});
    }
    
    const data = await translate_res.json();
    res.status(200).json(data.responseData.translatedText);

});

export default router;
