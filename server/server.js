import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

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
