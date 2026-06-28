import express from "express";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/:message/:inputLang/:outputLang",protect,async(req,res)=>{
    const {message,inputLang,outputLang} = req.params;
    if(!message)return res.status(404).json({ message: "Message error" });

    const translate_res = await fetch(`https://api.mymemory.translated.net/get?q=${message}`
    +`&langpair=${inputLang}|${outputLang}&de=csd5314@csd.uoc.gr`);
    if(!translate_res.ok){
        return res.status(400).json({message:"Translate error"});
    }
    
    const data = await translate_res.json();
    res.status(200).json(data.responseData.translatedText);

});



export default router;