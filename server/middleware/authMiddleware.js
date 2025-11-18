import jwt from "jsonwebtoken";
import User from "../models/User.js";

/* ---------------------------------------------
   🔒 Middleware: Verify JWT Token & Attach User
--------------------------------------------- */
export const protect = async (req, res, next) => {
  try {
    let token;

    // Authorization: Bearer <token>
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Not authorized, token missing" });
    }

    // 🔍 Verify Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found or deleted" });
    }

    // ✅ Attach user to request
    req.user = user;
    next();
  } catch (error) {
    console.error("Auth Error:", error.message);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

/* ---------------------------------------------
   🧑‍💼 Admin / Organizer Only Access
--------------------------------------------- */
export const adminOnly = (req, res, next) => {
  if (req.user && (req.user.role === "admin" || req.user.role === "organizer")) {
    next();
  } else {
    res.status(403).json({ message: "Access denied: Admins only" });
  }
};

/* ---------------------------------------------
   🏢 Exhibitor Only Access (Optional)
--------------------------------------------- */
export const exhibitorOnly = (req, res, next) => {
  if (req.user && req.user.role === "exhibitor") {
    next();
  } else {
    res.status(403).json({ message: "Access denied: Exhibitors only" });
  }
};
