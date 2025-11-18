// routes/organizerRoutes.js
import express from "express";
import Expo from "../models/Expo.js";
import Booth from "../models/Booth.js";
import User from "../models/User.js";
import multer from "multer";

const router = express.Router();

// =============== MULTER SETUP ===============
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// =============== STATS ===============
router.get("/stats", async (req, res) => {
  try {
    const exposCount = await Expo.countDocuments();
    const exhibitorsCount = await User.countDocuments({ role: "exhibitor" });
    const visitorsCount = await User.countDocuments({ role: "visitor" });
    const boothsCount = await Booth.countDocuments();

    // Pending exhibitors
    const exposWithRequests = await Expo.find({ "exhibitorRequests.0": { $exists: true } });
    const pendingExhibitors = [];
    exposWithRequests.forEach((expo) => {
      expo.exhibitorRequests.forEach((req) => {
        pendingExhibitors.push({
          _id: req._id,
          name: req.name || req.email,
          email: req.email,
          companyName: req.companyName,
          expoTitle: expo.title,
          expoId: expo._id,
          userId: req.userId,
        });
      });
    });

    // Approved exhibitors
    const exposWithExhibitors = await Expo.find({ "exhibitors.0": { $exists: true } });
    const approvedExhibitors = [];
    exposWithExhibitors.forEach((expo) => {
      expo.exhibitors.forEach((ex) => {
        approvedExhibitors.push({
          _id: ex._id,
          name: ex.name || ex.companyName,
          companyName: ex.companyName,
          email: ex.email,
          expoTitle: expo.title,
          expoId: expo._id,
        });
      });
    });

    res.json({
      expos: exposCount,
      exhibitors: exhibitorsCount,
      visitors: visitorsCount,
      booths: boothsCount,
      pendingExhibitors,
      approvedExhibitors,
    });
  } catch (err) {
    console.error("Stats error:", err);
    res.status(500).send("Server error");
  }
});

// =============== APPROVE EXHIBITOR REQUEST ===============
router.post("/approve/:expoId/:userId", async (req, res) => {
  try {
    const { expoId, userId } = req.params;
    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    const requestIndex = expo.exhibitorRequests.findIndex(
      (r) => r.userId.toString() === userId
    );
    if (requestIndex === -1) return res.status(404).json({ message: "Request not found" });

    const approvedExhibitor = expo.exhibitorRequests[requestIndex];
    expo.exhibitors.push(approvedExhibitor);
    expo.exhibitorRequests.splice(requestIndex, 1);

    await expo.save();
    res.json({ message: "Exhibitor approved successfully" });
  } catch (err) {
    console.error("Approve error:", err);
    res.status(500).json({ message: "Failed to approve exhibitor" });
  }
});

// =============== REJECT EXHIBITOR REQUEST ===============
router.post("/reject/:expoId/:userId", async (req, res) => {
  try {
    const { expoId, userId } = req.params;
    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    expo.exhibitorRequests = expo.exhibitorRequests.filter(
      (r) => r.userId.toString() !== userId
    );

    await expo.save();
    res.json({ message: "Exhibitor rejected successfully" });
  } catch (err) {
    console.error("Reject error:", err);
    res.status(500).json({ message: "Failed to reject exhibitor" });
  }
});

// =============== ALL BOOTHS ===============
router.get("/all-booths", async (req, res) => {
  try {
    const booths = await Booth.find()
      .populate({ path: "expo", select: "title" })
      .populate({ path: "exhibitor", select: "name email" });
    res.json(booths);
  } catch (err) {
    console.error("All booths error:", err);
    res.status(500).send("Server error");
  }
});

// =============== UPDATE BOOTH ===============
router.put("/booth/:id", upload.single("image"), async (req, res) => {
  try {
    const { title, size, description, expoId } = req.body;
    const booth = await Booth.findById(req.params.id);
    if (!booth) return res.status(404).json({ message: "Booth not found" });

    booth.title = title || booth.title;
    booth.size = size || booth.size;
    booth.description = description || booth.description;
    if (expoId) booth.expo = expoId;
    if (req.file) booth.image = req.file.filename;

    await booth.save();
    res.json(booth);
  } catch (err) {
    console.error("Update booth error:", err);
    res.status(500).send("Server error");
  }
});

// =============== DELETE BOOTH ===============
router.delete("/booth/:id", async (req, res) => {
  try {
    const booth = await Booth.findByIdAndDelete(req.params.id);
    if (!booth) return res.status(404).json({ message: "Booth not found" });
    res.json({ message: "Booth deleted successfully" });
  } catch (err) {
    console.error("Delete booth error:", err);
    res.status(500).send("Server error");
  }
});

export default router;
