import express from "express";
import { verifyToken, isAdmin } from "../middleware/auth.js";
import Expo from "../models/Expo.js";

const router = express.Router();

// 🟠 Get Pending Requests
router.get("/pending-requests", verifyToken, isAdmin, async (req, res) => {
  try {
    const expos = await Expo.find({ exhibitorRequests: { $exists: true, $not: { $size: 0 } } })
      .populate("exhibitorRequests", "name email")
      .select("title exhibitorRequests");
    res.json(expos);
  } catch (err) {
    console.error("Error fetching pending requests:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// 🟢 Approve Exhibitor
router.post("/approve/:expoId/:userId", verifyToken, isAdmin, async (req, res) => {
  try {
    const { expoId, userId } = req.params;
    const expo = await Expo.findById(expoId);

    if (!expo) return res.status(404).json({ message: "Expo not found" });

    // Remove from requests, add to approved
    expo.exhibitorRequests = expo.exhibitorRequests.filter(
      (id) => id.toString() !== userId
    );

    if (!expo.exhibitors.includes(userId)) {
      expo.exhibitors.push(userId);
    }

    await expo.save();
    res.json({ message: "Exhibitor approved successfully" });
  } catch (err) {
    console.error("Approval error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// 🔴 Reject Exhibitor
router.post("/reject/:expoId/:userId", verifyToken, isAdmin, async (req, res) => {
  try {
    const { expoId, userId } = req.params;
    const expo = await Expo.findById(expoId);

    if (!expo) return res.status(404).json({ message: "Expo not found" });

    expo.exhibitorRequests = expo.exhibitorRequests.filter(
      (id) => id.toString() !== userId
    );
    await expo.save();

    res.json({ message: "Exhibitor rejected" });
  } catch (err) {
    console.error("Rejection error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
