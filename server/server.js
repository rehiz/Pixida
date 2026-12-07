import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

// A short secret can be guessed offline from any user's token
if ((process.env.JWT_SECRET || "").length < 32) {
  console.error("JWT_SECRET must be at least 32 characters (openssl rand -hex 48)");
  process.exit(1);
}

const connectDB = async () => {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI);
      console.log(`MongoDB connected ${conn.connection.host}`);
    } catch (err) {
      console.log(err);
      process.exit(1);
    }
  };

connectDB();

app.listen(8000, () => console.log("App started on port 8000"));
