import express from "express";
import {
  createExpo,
  getAllExpos,
  getExpoById,
  updateExpo,
  deleteExpo,
  approveExhibitor,
  rejectExhibitor
} from "../controllers/expoController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// 📌 Basic CRUD Routes
router.get("/", getAllExpos);
router.get("/:id", getExpoById);
router.post("/", protect, adminOnly, upload.single("image"), createExpo);
router.put("/:id", protect, adminOnly, upload.single("image"), updateExpo);
router.delete("/:id", protect, adminOnly, deleteExpo);

// ✅ Approve Exhibitor
router.put("/:id/approve/:exhibitorId", protect, adminOnly, approveExhibitor);

// ✅ Reject Exhibitor
router.put("/:id/reject/:exhibitorId", protect, adminOnly, rejectExhibitor);

export default router;
