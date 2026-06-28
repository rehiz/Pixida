import express from "express";
import Note from "../models/Calendar.js"
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/",protect,async(req,res)=>{
    try{
        const notes  = await Note.find({user:req.user._id});
        res.status(200).json(notes);
    }catch(err){
        res.status(500).json({message:"Error contacting server"});
    }
});

router.post("/",protect,async(req,res)=>{
    const{date,text} = req.body;
    if(!date||!text)return res.status(400).json({message:"Missing fields"});

    try{
        const existing = await Note.findOne({user:req.user._id,date});
        if(existing){
            existing.text = text;
            await existing.save();
            return res.status(200).json(existing);
        }
        const note = await Note.create({ user: req.user._id,date,text });
        res.status(201).json(note);
    }catch(err){
        res.status(500).json({message:"Error contacting server"});
    }

});

router.delete("/:date",protect,async(req,res) => {
    try {
        await Note.findOneAndDelete({ user: req.user._id,date: req.params.date });
        res.status(200).json({ message: "Deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});


export default router;