// The Express app without the database connection or port, so tests can start it on their own.
import express from "express";
import authRoutes from './routes/auth.js';
import cors from "cors";
import helmet from "helmet";
import { apiLimit } from "./middleware/limits.js";
import flights from './routes/flights.js';
import weatherRouter from "./routes/weather.js";
import siteseeing from "./routes/siteseeing.js";
import event from "./routes/event.js";
import AIassistant from "./routes/AIassistant.js";
import reviews from "./routes/reviews.js";
import notes from "./routes/notes.js";
import cities from "./routes/cities.js";
import chat from "./routes/chat.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors({ origin: "http://localhost:3000" }));
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],   // react-select and framer-motion inject styles
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],   // airline logos, sights and event photos
      connectSrc: ["'self'", "https://api.open-meteo.com", "https://api.mymemory.translated.net"],   // called from the browser: their free quota is per IP
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: null,   // would break http://localhost in Safari
    },
  },
}));
app.use("/api", apiLimit);
// CSRF: the SameSite cookie already blocks this; also refuse what the browser labels cross-site
app.use("/api", (req, res, next) => {
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("sec-fetch-site") === "cross-site") {
    return res.status(403).json({ message: "Cross-site request refused" });
  }
  next();
});
app.use(express.json());
app.use("/api/users", authRoutes);
app.use("/api/flights", flights);
app.use("/api/weather", weatherRouter);
app.use("/api/siteseeing", siteseeing);
app.use("/api/event", event);
app.use("/api/AIassistant", AIassistant);
app.use("/api/reviews", reviews);
app.use("/api/notes", notes);
app.use("/api/cities", cities);
app.use("/api/chat", chat);

// Serve React production build
app.use(express.static(path.join(__dirname, "../client/build")));

// Catch-all: any non-API request -> return React's index.html
app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, "../client/build/index.html"));
});

// Log the details, show the user only a generic message. Express needs all four parameters.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? "Server error" : "Invalid request" });
});

export default app;
