import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId,ref: "User",required: true },
    username: {
        type:String,
        required:true
    },
    country:{
        type:String,
        required:true
    },
    city:{
        type:String
    },
    rating:{
        type:Number,
        required:true
    },
    text:{
        type:String,
        required:true
    }

},{timestamps:true});


const Review = mongoose.model("Review",reviewSchema);

export default Review;