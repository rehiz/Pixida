import express from "express";
import Review from "../models/Reviews.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();

router.post('/',protect,async(req,res)=>{
    const{country,city,rating,text} = req.body;
    if(!country||!rating||!text){
        return res.status(400).json({message:"Missing fields"});
    }

    if(rating > 5|| rating < 1){
        return res.status(400).json({message:"Rating must be 1-5"});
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
        console.log(err);
        res.status(500).json({message:"Server error"});
    }
});

router.get("/",protect,async(req,res)=>{
    try {
        const filter = {};
        if (req.query.country)filter.country = req.query.country;
        if (req.query.city)filter.city = req.query.city;

        const reviews = await Review.find(filter).sort({ createdAt: -1 });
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
      res.status(200).json({ message: "Deleted" });
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Server error" });
    }
  });



export default router;