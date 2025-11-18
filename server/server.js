// server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import userRoutes from "./routes/userRoutes.js";
import expoRoutes from "./routes/expoRoutes.js";
import exhibitorRoutes from "./routes/exhibitorRoutes.js";
import organizerRoutes from "./routes/organizerRoutes.js";  // Correct import here
import feedbackRoutes from "./routes/feedbackRoutes.js";
import exhibitorProfileRoutes from "./routes/exhibitorProfileRoutes.js";
import path from "path";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads"))); // ✅ serve images

// Routes
app.use("/api/users", userRoutes);               // User routes
app.use("/api/expos", expoRoutes);               // Expo routes
app.use("/api/exhibitor", exhibitorRoutes);     // Exhibitor routes
app.use("/api/organizer", organizerRoutes);     // Organizer stats route
app.use("/api/feedback", feedbackRoutes);
app.use("/api/exhibitor", exhibitorProfileRoutes);



app.get("/", (req, res) => res.send("EventSphere API is running..."));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

