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

},{
    timestamps:true,
    // Never send author ids to other users
    toJSON: { transform: (doc, ret) => { delete ret.user; } }
});

// One review per place
reviewSchema.index({ user: 1, country: 1, city: 1 }, { unique: true });


const Review = mongoose.model("Review",reviewSchema);

// An index can't be built over existing duplicates; say so instead of failing silently
Review.on("index", (err) => err && console.error("Reviews index:", err.message));

export default Review;
