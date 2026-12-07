import User from "../models/Users.js";
import jwt from 'jsonwebtoken';
import cookie from "cookie";

export const COOKIE = "pixida_token";

export const protect = async (req,res,next) => {
    const refuse = () => res.status(401).json({message: "Not authorized,token failed"});

    let decoded;
    try{
        // Verify user token is still valid
        const token = cookie.parse(req.headers.cookie || "")[COOKIE];
        decoded = jwt.verify(token,process.env.JWT_SECRET,{algorithms:["HS256"]});
    }catch{
        return refuse();
    }

    // Find the user with that token
    const user = await User.findById(decoded.id).select("-password");
    // Deleted account, or the user has logged out since the token was issued
    if (!user || (user.tokenVersion ?? 0) !== decoded.v) return refuse();

    req.user = user;
    return next();
}
