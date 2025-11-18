import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, default: "" },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  // ✅ Add missing fields
  phone: { type: String, default: "" },
  bio: { type: String, default: "" },
  avatar: { type: String, default: "" },

  role: {
    type: String,
    enum: ["admin", "organizer", "exhibitor", "visitor"],
    default: "visitor",
  },
}, { timestamps: true });

export default mongoose.model("User", userSchema);
