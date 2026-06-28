import mongoose from "mongoose";

const chatSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId,ref: "User",required: true },
    username: {type: String,required: true },
    country:{type:String,required:true},
    text:{type:String,required:true}
});

export default mongoose.model("chat",chatSchema);