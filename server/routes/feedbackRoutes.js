import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  submitFeedback,
  getFeedbacks,
  deleteFeedback,
} from "../controllers/feedbackControllers.js";

const router = express.Router();

// Submit feedback
router.post("/", protect, submitFeedback);

// Get all feedbacks for an expo
router.get("/:expoId", protect, getFeedbacks);

// Delete feedback by ID (only the creator can delete)
router.delete("/:feedbackId", protect, deleteFeedback);

export default router;
