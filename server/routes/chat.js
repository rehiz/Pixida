import express from "express";
import ChatMessage from "../models/Chat.js";
import { protect } from "../middleware/auth.js";
import { postLimit } from "../middleware/limits.js";
import { isText } from "../middleware/validate.js";

const router = express.Router();

router.get("/", protect, async (req, res) => {
    const {country,since} = req.query;
    if (!country) return res.json([]);
    if (typeof country !== "string" || (since && isNaN(new Date(since)))) {
      return res.status(400).json({ message: "Invalid request" });
    }
  
    const filter = { country };
    if (since) filter.createdAt = { $gt: new Date(since) };
  
    try {
      const messages = await ChatMessage.find(filter)
        .sort({ _id: -1 })
        .limit(200);
      res.json(messages.reverse());   // the newest 200, oldest first
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Server error" });
    }
  });
  
  
  router.post("/",protect,postLimit,async (req,res) => {
    const { country,text } = req.body || {};
    if (!isText(country,100) || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({ message: "Missing fields" });
    }
    if (text.length > 500) {
      return res.status(400).json({ message: "Message too long (max 500)" });
    }
    try {
      const msg = await ChatMessage.create({
        user: req.user._id,
        username: req.user.username,
        country,
        text: text.trim(),
      });
      res.status(201).json(msg);
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Server error" });
    }
  });

  // Delete a chat message (owner or admin)
  router.delete("/:id", protect, async (req, res) => {
    try {
      const msg = await ChatMessage.findById(req.params.id);
      if (!msg) return res.status(404).json({ message: "Message not found" });

      const isOwner = msg.user.toString() === req.user._id.toString();
      const isAdmin = req.user.role === "admin";
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: "Not allowed" });
      }

      await msg.deleteOne();
      if (!isOwner) console.warn(`Admin ${req.user._id} deleted chat message ${msg._id}`);
      res.status(200).json({ message: "Deleted" });
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: "Server error" });
    }
  });

  export default router;