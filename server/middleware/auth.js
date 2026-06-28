import User from "../models/Users.js";
import jwt from 'jsonwebtoken';


export const protect = async (req,res,next) => {
    let token;
    // Checks if token exists and starts with bearer
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")){
        try{
            // Verify user token is still valid
            token = req.headers.authorization.split(" ")[1];
            const decoded = jwt.verify(token,process.env.JWT_SECRET);

            // Find the user with that token
            req.user = await User.findById(decoded.id).select("-password");
            
            return next();
        }catch(err){
            console.error("Token failed");
            return res.status(401).json({message: "Not authorized,token failed"});
        }
    }
    return res.status(401).json({message: "Not authorized,token failed"});

}

// Allows access only to admins.
export const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ message: "Admin only" });
    }
    return next();
}