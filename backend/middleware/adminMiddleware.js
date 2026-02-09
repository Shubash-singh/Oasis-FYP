import User from "../models/user.model.js";

// Admin Role Middleware
export const adminAuth = async (req, res, next) => {
  try {
    // Check if user is authenticated (from previous auth middleware)
    const userId = req.user.id;
    const user = await User.findById(userId);
    console.log(user.role);
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        message: "Authentication required" 
      });
    }

    // Check if user has admin role
    if (user.role !== 'admin') {
      return res.status(403).json({ 
        success: false,
        message: "Access denied. Admin privileges required." 
      });
    }

    next();
  } catch (error) {
    console.error("Admin auth error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};
