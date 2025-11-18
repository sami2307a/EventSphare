import mongoose from "mongoose";
import Expo from "../models/Expo.js";

// ----------------------------
// Create Expo
// ----------------------------
export const createExpo = async (req, res) => {
  try {
    const expoData = { ...req.body, createdBy: req.user._id };
    if (req.file) expoData.image = req.file.filename;
    const expo = await Expo.create(expoData);
    res.status(201).json({ message: "Expo created successfully", expo });
  } catch (err) {
    console.error("❌ Create Expo error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ----------------------------
// Get all expos
// ----------------------------
export const getAllExpos = async (req, res) => {
  try {
    const expos = await Expo.find()
      .populate("createdBy", "name email")
      .populate("exhibitors", "name email username")
      .populate("exhibitorRequests", "name email username");
    res.json(expos);
  } catch (err) {
    console.error("❌ Get All Expos error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ----------------------------
// Get single expo
// ----------------------------
export const getExpoById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid Expo ID" });

    const expo = await Expo.findById(id)
      .populate("createdBy", "name email")
      .populate("exhibitors", "name email username")
      .populate("exhibitorRequests", "name email username");

    if (!expo) return res.status(404).json({ message: "Expo not found" });

    res.json(expo);
  } catch (err) {
    console.error("❌ Get Expo by ID error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ----------------------------
// Update Expo
// ----------------------------
export const updateExpo = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid Expo ID" });

    const expoData = { ...req.body };
    if (req.file) expoData.image = req.file.filename;

    const expo = await Expo.findByIdAndUpdate(id, expoData, { new: true })
      .populate("createdBy", "name email")
      .populate("exhibitors", "name email username")
      .populate("exhibitorRequests", "name email username");

    if (!expo) return res.status(404).json({ message: "Expo not found" });

    res.json({ message: "Expo updated successfully", expo });
  } catch (err) {
    console.error("❌ Update Expo error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ----------------------------
// Delete Expo
// ----------------------------
export const deleteExpo = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id))
      return res.status(400).json({ message: "Invalid Expo ID" });

    const expo = await Expo.findByIdAndDelete(id);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    res.json({ message: "Expo deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Expo error:", err);
    res.status(500).json({ message: err.message });
  }
};

// ----------------------------
// Approve Exhibitor + Assign Booths
// ----------------------------
export const approveExhibitor = async (req, res) => {
  try {
    const { id, exhibitorId } = req.params;
    const { booths } = req.body; // optional array of booth objects

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(exhibitorId)) {
      return res.status(400).json({ message: "Invalid Expo ID or Exhibitor ID" });
    }

    const expo = await Expo.findById(id);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    // ✅ Remove from pending requests
    expo.exhibitorRequests = expo.exhibitorRequests.filter(
      (reqId) => reqId.toString() !== exhibitorId
    );

    // ✅ Check exhibitor schema type
    if (expo.exhibitors.length && typeof expo.exhibitors[0] === "object" && expo.exhibitors[0].exhibitor) {
      // Structure: [{ exhibitor: ObjectId, booths: [...] }]
      const alreadyApproved = expo.exhibitors.find(
        (e) => e.exhibitor.toString() === exhibitorId
      );

      if (alreadyApproved) {
        alreadyApproved.booths = booths || alreadyApproved.booths || [];
      } else {
        expo.exhibitors.push({ exhibitor: exhibitorId, booths: booths || [] });
      }
    } else {
      // Structure: [ObjectId]
      if (!expo.exhibitors.find((e) => e.toString() === exhibitorId)) {
        expo.exhibitors.push(exhibitorId);
      }
    }

    await expo.save();

    const updatedExpo = await Expo.findById(id)
      .populate("createdBy", "name email")
      .populate("exhibitors.exhibitor", "name email username")
      .populate("exhibitorRequests", "name email username");

    res.json({ message: "✅ Exhibitor approved successfully", expo: updatedExpo });
  } catch (err) {
    console.error("❌ Approve Exhibitor error:", err);
    res.status(500).json({ message: "Failed to approve exhibitor", error: err.message });
  }
};

// ----------------------------
// Reject Exhibitor
// ----------------------------
export const rejectExhibitor = async (req, res) => {
  try {
    const { id, exhibitorId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(exhibitorId)) {
      return res.status(400).json({ message: "Invalid Expo ID or Exhibitor ID" });
    }

    const expo = await Expo.findById(id);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    // ✅ Remove from pending requests
    const before = expo.exhibitorRequests.length;
    expo.exhibitorRequests = expo.exhibitorRequests.filter(
      (reqId) => reqId.toString() !== exhibitorId
    );

    if (expo.exhibitorRequests.length === before) {
      return res.status(400).json({ message: "Exhibitor not found in pending requests" });
    }

    await expo.save();

    const updatedExpo = await Expo.findById(id)
      .populate("createdBy", "name email")
      .populate("exhibitors.exhibitor", "name email username")
      .populate("exhibitorRequests", "name email username");

    res.json({ message: "❌ Exhibitor rejected successfully", expo: updatedExpo });
  } catch (err) {
    console.error("❌ Reject Exhibitor error:", err);
    res.status(500).json({ message: "Failed to reject exhibitor", error: err.message });
  }
};


// Visitor registration for an expo
export const registerVisitor = async (req, res) => {
  const { expoId, userId } = req.body;
  try {
    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    expo.visitors.push(userId);
    await expo.save();

    // Create notification
    await Notification.create({
      message: `New visitor registered for ${expo.title}: ${req.user.name}`,
      type: "visitor",
      expo: expo._id,
      userId: userId
    });

    res.json({ message: "Visitor registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to register visitor" });
  }
};

