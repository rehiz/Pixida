import express from "express";
import "dotenv/config";
import authRoutes from './routes/auth.js';
import cors from "cors";
import mongoose from "mongoose";
import flights from './routes/flights.js';
import weatherRouter from "./routes/weather.js";
import siteseeing from "./routes/siteseeing.js";
import event from "./routes/event.js";
import AIassistant from "./routes/AIassistant.js";
import translate from "./routes/translate.js";
import reviews from "./routes/reviews.js";
import notes from "./routes/notes.js";
import cities from "./routes/cities.js";
import chat from "./routes/chat.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const connectDB = async () => {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI);
      console.log(`MongoDB connected ${conn.connection.host}`);
    } catch (err) {
      console.log(err);
      process.exit(1);
    }
  };

  
const app = express();
app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());
app.use("/api/users", authRoutes);
app.use("/api/flights", flights);
app.use("/api/weather", weatherRouter);
app.use("/api/siteseeing", siteseeing);
app.use("/api/event", event);
app.use("/api/AIassistant", AIassistant);
app.use("/api/translate", translate);
app.use("/api/reviews", reviews);
app.use("/api/notes", notes);
app.use("/api/cities", cities);
app.use("/api/chat", chat);

// Serve React production build
app.use(express.static(path.join(__dirname, "../client/build")));

// Catch-all: any non-API request ? return React's index.html
app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "../client/build/index.html"));
});

connectDB();

app.listen(8000, () => console.log("App started on port 8000"));