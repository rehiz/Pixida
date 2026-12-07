import express from "express";
import Review from "../models/Reviews.js";
import mongoose from "mongoose";
import { protect } from "../middleware/auth.js";
import { postLimit } from "../middleware/limits.js";
import { isText } from "../middleware/validate.js";

const PAGE_SIZE = 50;

const router = express.Router();

router.post('/',protect,postLimit,async(req,res)=>{
    const{country,city,rating,text} = req.body || {};
    if(!country||!rating||!text){
        return res.status(400).json({message:"Missing fields"});
    }

    if(!Number.isInteger(rating) || rating > 5|| rating < 1){
        return res.status(400).json({message:"Rating must be 1-5"});
    }

    if(!isText(country,100) || (city && !isText(city,100)) || !isText(text,2000)){
        return res.status(400).json({message:"Reviews can be at most 2000 characters"});
    }
    try{
        const review = await Review.create({
            user : req.user._id,
            username: req.user.username,
            country:country,
            city:city || null,
            text:text,
            rating:rating
        });
        res.status(201).json(review);
    }catch(err){
        if(err.code === 11000){
            return res.status(409).json({message:"You have already reviewed this place"});
        }
        console.log(err);
        res.status(500).json({message:"Server error"});
    }
});

router.get("/",protect,async(req,res)=>{
    try {
        const filter = {};
        const { country, city, before } = req.query;
        for (const value of [country, city, before]) {
            if (value !== undefined && typeof value !== "string") return res.status(400).json({ message: "Invalid request" });
        }
        if (country)filter.country = country;
        if (city)filter.city = city;
        // Next page: reviews older than this id
        if (before) {
            if (!mongoose.isValidObjectId(before)) return res.status(400).json({ message: "Invalid request" });
            filter._id = { $lt: before };
        }

        const reviews = await Review.find(filter).sort({ _id: -1 }).limit(PAGE_SIZE);
        res.status(200).json(reviews);
      } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Server error" });
      }
});

router.delete("/:id",protect,async(req,res) => {
    try {
      const review = await Review.findById(req.params.id);
      if (!review) return res.status(404).json({ message: "Review not found" });

      // Owner OR admin can delete
      const isOwner = review.user.toString() === req.user._id.toString();
      const isAdmin = req.user.role === "admin";
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: "Not allowed" });
      }

      await review.deleteOne();
      if (!isOwner) console.warn(`Admin ${req.user._id} deleted review ${review._id}`);
      res.status(200).json({ message: "Deleted" });
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Server error" });
    }
  });



export default router;