import Booth from "../models/Booth.js";
import Expo from "../models/Expo.js";

/* ------------------------------------------
   ✅ Get all booths (Admin or for testing)
------------------------------------------ */
export const getBooths = async (req, res) => {
  try {
    const booths = await Booth.find()
      .populate("expo", "title date location")
      .populate("exhibitor", "name email");
    res.json(booths);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ------------------------------------------
   ✅ Create new booth (Only for approved exhibitors)
------------------------------------------ */
export const createBooth = async (req, res) => {
  try {
    const { title, size, description, expoId } = req.body;
    const image = req.file ? req.file.filename : null;

    // Validate fields
    if (!title || !description || !expoId) {
      return res.status(400).json({ message: "Title, Description & Expo are required" });
    }

    // Check expo exists
    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    // Check exhibitor is approved for this expo
    if (!expo.exhibitors.includes(req.user._id)) {
      return res
        .status(403)
        .json({ message: "You are not approved to create a booth for this expo" });
    }

    // Create booth
    const booth = new Booth({
      title,
      size,
      description,
      image,
      expo: expoId,
      exhibitor: req.user._id,
    });

    await booth.save();
    res.status(201).json(booth);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ------------------------------------------
   ✅ Update booth (Exhibitor can only update own booth)
------------------------------------------ */
export const updateBooth = async (req, res) => {
  try {
    const booth = await Booth.findById(req.params.id);
    if (!booth) return res.status(404).json({ message: "Booth not found" });

    // ✅ Only owner exhibitor can update
    if (booth.exhibitor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this booth" });
    }

    booth.title = req.body.title || booth.title;
    booth.size = req.body.size || booth.size;
    booth.description = req.body.description || booth.description;
    if (req.file) booth.image = req.file.filename;

    await booth.save();
    res.json(booth);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ------------------------------------------
   ✅ Delete booth (Exhibitor can only delete own booth)
------------------------------------------ */
export const deleteBooth = async (req, res) => {
  try {
    const booth = await Booth.findById(req.params.id);
    if (!booth) return res.status(404).json({ message: "Booth not found" });

    // ✅ Only owner exhibitor can delete
    if (booth.exhibitor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete this booth" });
    }

    await booth.deleteOne();
    res.json({ message: "Booth deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ------------------------------------------
   ✅ Get booths for a specific expo (for visitors)
------------------------------------------ */
export const getBoothsByExpo = async (req, res) => {
  try {
    const booths = await Booth.find({ expo: req.params.expoId })
      .populate("exhibitor", "name email")
      .populate("expo", "title date location");

    res.json(booths);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
