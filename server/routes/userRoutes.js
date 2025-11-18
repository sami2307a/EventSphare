import express from "express";
import {
  registerUser,
  loginUser,
  checkEmail,
  resetPassword,
  updateProfile,
  getMe,
  getMyRegistrations,
  cancelRegistration,
} from "../controllers/authControllers.js";
import { protect } from "../middleware/authMiddleware.js";
import multer from "multer";

// ✅ Avatar Upload Setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/avatars"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

const router = express.Router();

// ✅ Register & Login
router.post("/register", registerUser);
router.post("/login", loginUser);

// ✅ Get Logged-in User
router.get("/me", protect, getMe);

// ✅ Update Profile (supports avatar upload)
router.put("/me", protect, upload.single("avatar"), updateProfile);

// ✅ Email + Reset Password
router.post("/check-email", checkEmail);
router.put("/reset-password", resetPassword);

// ✅ ⭐ MySchedule — Visitor Registered Expos
router.get("/me/registrations", protect, getMyRegistrations);
// Cancel a registration
router.delete("/registrations/:expoId", protect, cancelRegistration);


export default router;
