import express from "express";
import multer from "multer";
import { protect } from "../middleware/authMiddleware.js";
import {
  getBooths,
  createBooth,
  updateBooth,
  deleteBooth,
  getBoothsByExpo,
} from "../controllers/boothController.js";

const router = express.Router();

// 🖼️ File upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// Routes
router.get("/", getBooths); // admin/all
router.get("/expo/:expoId", getBoothsByExpo); // visitor view
router.post("/", protect, upload.single("image"), createBooth);
router.put("/:id", protect, upload.single("image"), updateBooth);
router.delete("/:id", protect, deleteBooth);

export default router;
