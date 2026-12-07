import rateLimit from "express-rate-limit";

const limit = (minutes, max, options) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      console.warn(`Rate limit: ${req.method} ${req.baseUrl} from ${req.ip}`);
      res.status(429).json({ message: "Too many requests, please try again later" });
    },
    ...options,
  });

// For routes behind protect: count per account, so people sharing an IP don't block each other
const byUser = { keyGenerator: (req) => String(req.user._id) };

// shortcut: counters live in memory, use a shared store when running more than one server
export const apiLimit = limit(1, 300);
export const loginLimit = limit(15, 10, { skipSuccessfulRequests: true });
export const registerLimit = limit(60, 20);
export const aiLimit = limit(1, 10, byUser);
export const flightLimit = limit(10, 30, byUser);
export const translateLimit = limit(1, 40, byUser);
export const postLimit = limit(1, 20, byUser);
