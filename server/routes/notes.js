import express from "express";
import Note from "../models/Calendar.js"
import { protect } from "../middleware/auth.js";
import { postLimit } from "../middleware/limits.js";
import { isText } from "../middleware/validate.js";

const router = express.Router();

router.get("/",protect,async(req,res)=>{
    try{
        const notes  = await Note.find({user:req.user._id});
        res.status(200).json(notes);
    }catch(err){
        console.error(err);
        res.status(500).json({message:"Error contacting server"});
    }
});

router.post("/",protect,postLimit,async(req,res)=>{
    const{date,text} = req.body || {};
    if(!date||!text)return res.status(400).json({message:"Missing fields"});
    if(!/^\d{4}-\d{1,2}-\d{1,2}$/.test(date) || typeof date !== "string" || !isText(text,2000)){
        return res.status(400).json({message:"Notes can be at most 2000 characters"});
    }

    try{
        // One atomic step, so saving twice at once can't create two notes
        const note = await Note.findOneAndUpdate(
            {user:req.user._id,date},
            {$set:{text}},
            {upsert:true,new:true}
        );
        res.status(200).json(note);
    }catch(err){
        console.error(err);
        res.status(500).json({message:"Error contacting server"});
    }

});

router.delete("/:date",protect,async(req,res) => {
    try {
        await Note.findOneAndDelete({ user: req.user._id,date: req.params.date });
        res.status(200).json({ message: "Deleted" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});


export default router;