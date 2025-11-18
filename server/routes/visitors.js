// routes/visitor.js
import express from "express";
import Expo from "../models/Expo.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Visitor registers for an expo
router.post("/expos/:expoId/register", protect, async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!expoId) return res.status(400).json({ message: "Expo ID is required" });

    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    // Check if already registered
    const userId = req.user._id.toString();
    if (expo.registeredVisitors.map(id => id.toString()).includes(userId)) {
      return res.status(400).json({ message: "Already registered for this expo" });
    }

    // Add visitor
    expo.registeredVisitors.push(req.user._id);
    await expo.save();

    res.json({ message: "Successfully registered for the expo!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to register for expo" });
  }
});

// ✅ Get single expo with registration info
router.get("/expos/:id", protect, async (req, res) => {
  try {
    const expo = await Expo.findById(req.params.id)
      .populate("exhibitors", "name logo category")
      .populate("registeredVisitors", "name email"); // optional, for display
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    // Check if current user is registered
    const isRegistered = expo.registeredVisitors
      .map(id => id._id.toString())
      .includes(req.user._id.toString());

    res.json({ ...expo.toObject(), isRegistered });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch expo" });
  }
});

export default router;
