import User from "../models/user.model.js";

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password");
    res.status(200).json(users);
  } catch (error) {
    console.error("Get Users error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error("Get Profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { full_name, phone, avatar_url } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (full_name) user.name = full_name; // Assuming 'name' in model based on auth.controller
    if (phone) user.phone = phone;
    if (avatar_url) user.avatar_url = avatar_url;

    await user.save();

    const updatedUser = await User.findById(req.user.id).select("-password");
    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser
    });
  } catch (error) {
    console.error("Update Profile error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      console.log("Upload failed: No file in request");
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Convert full path to relative URL
    const imageUrl = `/images/profiles/${req.file.filename}`;
    console.log(`Image uploaded to: ${imageUrl} for user: ${req.user?.id}`);
    
    // Also update the user record directly
    const user = await User.findById(req.user.id);
    if (user) {
      user.avatar_url = imageUrl;
      await user.save();
      console.log("User record updated with new avatar_url");
    } else {
      console.log("User not found during image upload association");
    }

    res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      imageUrl: imageUrl
    });
  } catch (error) {
    console.error("Upload Profile Image error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
