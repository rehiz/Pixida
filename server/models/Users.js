import mongoose from "mongoose";
import bcrypt from 'bcryptjs';

// User Schema Stored in DB
const userSchema = new mongoose.Schema({
    username:{
        type:String,
        required:true,
        unique:true
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true
    },
    role:{
        type:String,
        required:true,
        enum: ["user","admin"], 
        default: "user" 
    },
    // Raised on logout, which makes every token issued before it invalid
    tokenVersion:{
        type:Number,
        default:0
    }

},{timestamps:true});

// Runs before saving user 
userSchema.pre("save",async function(next){
    
    /* Checks if password was modified
    ,if NOT then it stops the encryption */
    if (!this.isModified("password")) return next(); 

    // Encrypt password
    const salt = await bcrypt.genSalt(10); // add salt to the password
    this.password = await bcrypt.hash(this.password,salt);
    
    next();
});

// Checks if password matches
userSchema.methods.matchPassword = async function(enteredPassword){
    return await bcrypt.compare(enteredPassword,this.password);
}

const User = mongoose.model("User",userSchema);

export default User;