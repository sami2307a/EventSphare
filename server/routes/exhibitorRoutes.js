import express from "express";
import multer from "multer";
import Booth from "../models/Booth.js";
import Expo from "../models/Expo.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// 🖼️ Image Upload Setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

/* -----------------------------------------
   📍 Exhibitor Routes (Expo Requests + Booths)
----------------------------------------- */

// ✅ Get all expos (admin-created expos)
router.get("/available-expos", protect, async (req, res) => {
  try {
    const expos = await Expo.find();
    res.json(expos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load expos" });
  }
});

// ✅ Exhibitor applies for an expo (pending requests)
router.post("/apply/:expoId", protect, async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!expoId) return res.status(400).json({ message: "Expo ID is required" });

    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    const userId = req.user._id.toString();

    if (expo.exhibitors.map(id => id.toString()).includes(userId)) {
      return res.status(400).json({ message: "Already approved for this expo" });
    }

    if (expo.exhibitorRequests.map(id => id.toString()).includes(userId)) {
      return res.status(400).json({ message: "Already applied for this expo" });
    }

    expo.exhibitorRequests.push(req.user._id);
    await expo.save();

    res.json({ message: "Request submitted. Waiting for admin approval." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to apply for expo" });
  }
});

// ✅ Exhibitor — get approved expos
router.get("/my-expos", protect, async (req, res) => {
  try {
    const expos = await Expo.find({ exhibitors: req.user._id });
    res.json(expos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load your expos" });
  }
});

// ✅ Exhibitor — get pending expo requests
router.get("/pending-expos", protect, async (req, res) => {
  try {
    const expos = await Expo.find({ exhibitorRequests: req.user._id });
    res.json(expos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to load pending expos" });
  }
});

// ✅ Exhibitor — get single expo detail
router.get("/expo/:id", protect, async (req, res) => {
  try {
    const expo = await Expo.findById(req.params.id)
      .populate("exhibitors", "name logo category");

    if (!expo) return res.status(404).json({ message: "Expo not found" });

    const userId = req.user._id.toString();
    const isApplied = expo.exhibitorRequests.map(id => id.toString()).includes(userId);
    const isRegistered = expo.registeredVisitors.map(id => id.toString()).includes(userId);

    res.json({ ...expo.toObject(), isApplied, isRegistered });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch expo" });
  }
});

// ✅ Admin — approve exhibitor
router.put("/approve/:expoId/:userId", protect, async (req, res) => {
  try {
    const { expoId, userId } = req.params;

    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    expo.exhibitorRequests = expo.exhibitorRequests.filter(id => id.toString() !== userId);

    if (!expo.exhibitors.map(id => id.toString()).includes(userId)) {
      expo.exhibitors.push(userId);
    }

    await expo.save();
    res.json({ message: "Exhibitor approved successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to approve exhibitor" });
  }
});

// ✅ Admin — reject exhibitor
router.put("/reject/:expoId/:userId", protect, async (req, res) => {
  try {
    const { expoId, userId } = req.params;

    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    expo.exhibitorRequests = expo.exhibitorRequests.filter(id => id.toString() !== userId);

    await expo.save();
    res.json({ message: "Exhibitor request rejected" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to reject exhibitor" });
  }
});

/* -----------------------------------------
   🎪 Booth Management
----------------------------------------- */

router.get("/booths", protect, async (req, res) => {
  try {
    const booths = await Booth.find({ exhibitor: req.user._id }).populate("expo", "title");
    res.json(booths);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch booths" });
  }
});

router.post("/booth", protect, upload.single("image"), async (req, res) => {
  try {
    const { title, size, description, expoId } = req.body;

    if (!title || !description) return res.status(400).json({ message: "Title & Description required" });

    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    if (!expo.exhibitors.map(id => id.toString()).includes(req.user._id.toString())) {
      return res.status(403).json({ message: "Not approved to create a booth for this expo" });
    }

    const booth = await Booth.create({
      title,
      size,
      description,
      expo: expoId,
      exhibitor: req.user._id,
      image: req.file ? req.file.filename : null,
    });

    res.json(booth);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to create booth" });
  }
});

router.put("/booth/:id", protect, upload.single("image"), async (req, res) => {
  try {
    const booth = await Booth.findById(req.params.id);
    if (!booth) return res.status(404).json({ message: "Booth not found" });

    booth.title = req.body.title || booth.title;
    booth.size = req.body.size || booth.size;
    booth.description = req.body.description || booth.description;

    if (req.file) booth.image = req.file.filename;

    await booth.save();
    res.json(booth);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update booth" });
  }
});

router.delete("/booth/:id", protect, async (req, res) => {
  try {
    await Booth.findByIdAndDelete(req.params.id);
    res.json({ message: "Booth deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete booth" });
  }
});

/* -----------------------------------------
   🧍‍♂️ Visitor Routes
----------------------------------------- */

// ✅ Register visitor for an expo
router.post("/:expoId/register", protect, async (req, res) => {
  try {
    const expo = await Expo.findById(req.params.expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    const userId = req.user._id.toString();
    if (expo.registeredVisitors.map(id => id.toString()).includes(userId)) {
      return res.status(400).json({ message: "Already registered" });
    }

    expo.registeredVisitors.push(userId);
    await expo.save();

    res.json({ message: "Successfully registered" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to register" });
  }
});

// ✅ Get all booths under a specific expo
router.get("/expo/:expoId/booths", async (req, res) => {
  try {
    const booths = await Booth.find({ expo: req.params.expoId })
      .populate("exhibitor", "name email")
      .populate("expo", "title date location");

    res.json(booths);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch booths" });
  }
});

// ✅ Cancel visitor registration
router.delete("/registrations/:expoId", protect, async (req, res) => {
  try {
    const { expoId } = req.params;

    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    const userId = req.user._id.toString();

    if (!expo.registeredVisitors.map(id => id.toString()).includes(userId)) {
      return res.status(400).json({ message: "Not registered" });
    }

    expo.registeredVisitors = expo.registeredVisitors.filter(
      (id) => id.toString() !== userId
    );

    await expo.save();

    res.json({ message: "Registration cancelled successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to cancel registration" });
  }
});


export default router;
