// models/Expo.js
import mongoose from "mongoose";

const expoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    date: { type: String, required: true },
    location: { type: String, required: true },
    description: { type: String },
    theme: { type: String },
    category: { type: String },
    image: { type: String }, 
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // Exhibitors
    exhibitors: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    exhibitorRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    // ✅ Visitors who registered for expo
    registeredVisitors: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export default mongoose.model("Expo", expoSchema);
