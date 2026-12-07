import mongoose from "mongoose";

const chatSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId,ref: "User",required: true },
    username: {type: String,required: true },
    country:{type:String,required:true},
    text:{type:String,required:true}
},{
    timestamps:true,
    // Never send author ids to other users
    toJSON: { transform: (doc, ret) => { delete ret.user; } }
});

chatSchema.index({ country: 1, _id: -1 });

export default mongoose.model("chat",chatSchema);