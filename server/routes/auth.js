import express from "express";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';
import User from "../models/Users.js";
import Note from "../models/Calendar.js";
import Review from "../models/Reviews.js";
import ChatMessage from "../models/Chat.js";
import { protect, COOKIE } from "../middleware/auth.js";
import { loginLimit, registerLimit } from "../middleware/limits.js";
import { isText } from "../middleware/validate.js";
import { forgetConversation } from "./AIassistant.js";

const router = express.Router();

// Compared against when the email is unknown, so both cases take equally long
const DUMMY_HASH = bcrypt.hashSync("no such user", 10);

const TAKEN = "Could not create an account with that email or username";

const publicUser = (user) => ({ id: user._id, username: user.username, email: user.email, role: user.role });

const cookieOptions = () => ({
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
});

// Log the user in: the token goes in a cookie that page scripts can't read
const startSession = (res, user) => {
    const token = jwt.sign({ id: user._id, v: user.tokenVersion ?? 0 }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: 24 * 60 * 60 * 1000 });
};

// Register User
router.post('/register',registerLimit,async (req,res)=>{
    const {username,email,password} = req.body || {};
    try{
        // No empty fields check
        if(!username || !email || !password){
            return res.status(400).json({message:"Please fill all the fields"});
        }

        if(!isText(username,30)){
            return res.status(400).json({message:"Username can be at most 30 characters"});
        }

        // The length check must come first: the regex is slow on very long input
        if(!isText(email,254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
          return res.status(400).json({message:"Please enter a valid email"});
        }

        // bcrypt ignores everything after 72 bytes
        if(typeof password !== "string" || Buffer.byteLength(password) > 72){
          return res.status(400).json({message:"Password is too long"});
        }

        if(!/[A-Z]/.test(password) || !/[^a-zA-Z0-9]/.test(password)){
          return res.status(400).json({message:"Password must contain a capital letter and one special character"});
        }
        
        if(password.length < 8){
            return res.status(400).json({message:"Password must be at least 8 characters long"})
        }

        // Check if user exists. One message for both, so it doesn't confirm which emails are registered
        if(await User.findOne({$or:[{email},{username}]})){
            return res.status(400).json({message:TAKEN});
        }

        const user = await User.create({username,email,password});
        startSession(res,user);
        res.status(201).json(publicUser(user));

    }catch(err){
        if(err.code === 11000) return res.status(400).json({message:TAKEN});
        console.error(err);
        res.status(500).json({message:"Server Error"});
    }
})

// Login User
router.post("/login", loginLimit, async (req, res) => {
    const { email, password } = req.body || {};
  
    try {
      // Strings only: an object here would be run as a MongoDB operator
      if (!isText(email, 254) || !isText(password, 1000)) {
        return res.status(400).json({ message: "Please fill all the fields" });
      }
      // Find the user
      const user = await User.findOne({ email });
      const matches = user ? await user.matchPassword(password) : await bcrypt.compare(password, DUMMY_HASH);
      
      // Check if user credentials are correct
      if (!user || !matches) {
        console.warn(`Failed login for ${user ? `user ${user._id}` : "unknown email"} from ${req.ip}`);
        return res.status(400).json({ message: "Invalid credentials" });
      }
      
      forgetConversation(user._id);
      startSession(res, user);
      res.status(200).json(publicUser(user));
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Server Error" });
    }
  });

// Logs the user out on every device
router.post("/logout", protect, async (req, res) => {
    await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
    forgetConversation(req.user._id);
    res.clearCookie(COOKIE, cookieOptions());
    res.status(200).json({ message: "Logged out" });
});

// Gets User info
router.get("/me",protect,async (req,res)=>{
    res.status(200).json(publicUser(req.user))
})

// Deletes the account and everything the user wrote
router.delete("/me", protect, loginLimit, async (req, res) => {
    const password = req.body?.password;
    const user = await User.findOne({ _id: req.user._id });
    if (!isText(password, 1000) || !(await user.matchPassword(password))) {
        console.warn(`Failed account deletion for user ${req.user._id} from ${req.ip}`);
        return res.status(400).json({ message: "Wrong password" });
    }
    const mine = { user: user._id };
    await Promise.all([Note.deleteMany(mine), Review.deleteMany(mine), ChatMessage.deleteMany(mine)]);
    await user.deleteOne();
    forgetConversation(user._id);
    console.log(`Account deleted: user ${user._id}`);
    res.clearCookie(COOKIE, cookieOptions());
    res.status(200).json({ message: "Account deleted" });
});

export default router;
