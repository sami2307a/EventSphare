import express from "express";
import multer from "multer";
import { protect } from "../middleware/authMiddleware.js";
import { 
  getExhibitorProfile, 
  updateExhibitorProfile 
} from "../controllers/exhibitorProfileController.js";

const router = express.Router();

// File Upload Setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/logos"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// ✅ Fetch Profile
router.get("/profile", protect, getExhibitorProfile);

// ✅ Update Profile
router.put("/profile", protect, upload.single("logo"), updateExhibitorProfile);

export default router;
