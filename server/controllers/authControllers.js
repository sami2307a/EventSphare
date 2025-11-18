import User from "../models/User.js";
import Expo from "../models/Expo.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ====================== REGISTER ======================
export const registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, role });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        bio: user.bio || "",
        avatar: user.avatar || "",
        role: user.role || "visitor",
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// ====================== LOGIN ======================
export const loginUser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        bio: user.bio || "",
        avatar: user.avatar || "",
        role: user.role || "visitor",
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// ====================== GET CURRENT USER ======================
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      id: user._id,
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      bio: user.bio || "",
      avatar: user.avatar || "",
      role: user.role || "visitor",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not fetch user" });
  }
};

// ====================== CHECK EMAIL ======================
export const checkEmail = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    res.json({ exists: !!user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error checking email" });
  }
};

// ====================== RESET PASSWORD ======================
export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    const hashed = await bcrypt.hash(newPassword, 10);
    user.password = hashed;
    await user.save();

    res.status(200).json({ message: "Password reset successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error resetting password" });
  }
};

// ====================== UPDATE PROFILE ======================
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const { name, phone, bio, password } = req.body;

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    if (password) user.password = await bcrypt.hash(password, 10);
    if (req.file) user.avatar = "/uploads/avatars/" + req.file.filename;

    await user.save();

    res.json({
      id: user._id,
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      bio: user.bio || "",
      avatar: user.avatar || "",
      role: user.role || "visitor",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Could not update profile" });
  }
};

// ====================== GET MY REGISTERED EXPOS (MySchedule) ======================
export const getMyRegistrations = async (req, res) => {
  try {
    const expos = await Expo.find({ registeredVisitors: req.user._id }).select("title date");

    const formatted = expos.map((e) => ({
      _id: e._id,
      expoId: e._id,
      expoTitle: e.title,
      date: e.date,
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch registrations" });
  }
};

// ====================== CANCEL REGISTRATION ======================
export const cancelRegistration = async (req, res) => {
  try {
    const { expoId } = req.params;
    const userId = req.user.id;

    // Find the expo
    const expo = await Expo.findById(expoId);
    if (!expo) return res.status(404).json({ message: "Expo not found" });

    // Ensure registeredVisitors is an array
    if (!Array.isArray(expo.registeredVisitors)) expo.registeredVisitors = [];

    // Check if user is actually registered
    if (!expo.registeredVisitors.includes(userId)) {
      return res.status(400).json({ message: "You are not registered for this expo" });
    }

    // Remove user from registeredVisitors
    expo.registeredVisitors = expo.registeredVisitors.filter(
      (id) => id.toString() !== userId.toString()
    );

    await expo.save();

    res.status(200).json({ message: "Registration canceled successfully" });
  } catch (err) {
    console.error("Cancel registration error:", err);
    res.status(500).json({ message: "Failed to cancel registration" });
  }
};
