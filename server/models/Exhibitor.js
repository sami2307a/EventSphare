import mongoose from "mongoose";

const exhibitorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  companyName: { type: String, default: "" },
  contactEmail: { type: String, default: "" },
  contactPhone: { type: String, default: "" },
  description: { type: String, default: "" },
  logo: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.model("Exhibitor", exhibitorSchema);
