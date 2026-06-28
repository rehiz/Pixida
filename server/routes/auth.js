import express from "express";
import User from "../models/Users.js";
import { protect } from "../middleware/auth.js";
import jwt from 'jsonwebtoken';

const router = express.Router();

// Register User
router.post('/register',async (req,res)=>{
    const {username,email,password} = req.body;
    try{
        // No empty fields check
        if(!username || !email || !password){
            return res.status(400).json({message:"Please fill all the fields"});
        }

        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
          return res.status(400).json({message:"Please enter a valid email"});
        }

        if(!/[A-Z]/.test(password) || !/[^a-zA-Z0-9]/.test(password)){
          return res.status(400).json({message:"Password must contain a capital letter and one special character"});
        }
        
        if(password.length < 8){
            return res.status(400).json({message:"Password must be at least 8 characters long"})
        }

        // Check if user exists
        const userExists = await User.findOne({email});
        const usernameExists = await User.findOne({username});
        if(userExists){
            return res.status(400).json({message:"Email is already being used"});
        }

        if(usernameExists){
          return res.status(400).json({message:"Username is already being used"});
        }

        // Create user && user-token
        const user = await User.create({username,email,password});
        const token = generateToken(user._id);
        res.status(201).json({
            id:user._id,
            username: user.username,
            email: user.email,
            token
        })

    }catch(err){
        res.status(500).json({message:"Server Error"});
    }
})

// Login User
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
  
    try {
      // No empty fields check
      if (!email || !password) {
        return res.status(400).json({ message: "Please fill all the fields" });
      }
      // Find the user
      const user = await User.findOne({ email });
      
      // Check if user credentials are correct
      if (!user || !(await user.matchPassword(password))) {
        return res.status(400).json({ message: "Invalid credentials" });
      }
      
      const token = generateToken(user._id);
  
      res.status(200).json({
        id: user._id,
        username: user.username,
        email: user.email,
        token,
      });
    } catch (err) {
      console.log(err); 
      res.status(500).json({ message: "Server Error" });
    }
  });

// Gets User info
router.get("/me",protect,async (req,res)=>{
    res.status(200).json(req.user)
})

// Generate token given an id
const generateToken = (id) =>{
    return jwt.sign({id},process.env.JWT_SECRET,{expiresIn:"1d"});// user must log in again after a day
}


export default router;