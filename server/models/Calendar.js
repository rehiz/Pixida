import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId,ref: "User",required: true },
    date:{
        type:String,
        required:true
    },
    text:{
        type:String,
        required:true
    }
},{ timestamps: true });

noteSchema.index({ user: 1, date: 1 }, { unique: true });

const Note = mongoose.model("Note",noteSchema);

// An index can't be built over existing duplicates; say so instead of failing silently
Note.on("index", (err) => err && console.error("Notes index:", err.message));

export default Note;
