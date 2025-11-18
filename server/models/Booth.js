import mongoose from "mongoose";

const boothSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  size: { type: String, default: "3x3" },
  image: { type: String },
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo" },
  exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

export default mongoose.model("Booth", boothSchema);
