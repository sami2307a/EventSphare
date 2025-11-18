import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema({
  expoId: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
  userId: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  feedback: { type: String, required: true },
}, { timestamps: true });

export default mongoose.model("Feedback", feedbackSchema);
