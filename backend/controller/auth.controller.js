import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// REGISTER USER
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Email structure validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    // Email domain validation (only gmail.com, yahoo.com, outlook.com)
    const allowedDomains = ["gmail.com", "yahoo.com", "outlook.com"];
    const emailParts = email.split("@");
    const domain = emailParts[emailParts.length - 1]?.toLowerCase();
    if (!allowedDomains.includes(domain)) {
      return res.status(400).json({ 
        message: "Only Gmail, Yahoo, and Outlook email addresses are allowed (e.g., @gmail.com, @yahoo.com, @outlook.com)." 
      });
    }

    // Password complexity validation (8+ characters, 1 uppercase, 1 lowercase, 1 number, 1 special char)
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*(),.?":{}|<>_]).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ 
        message: "Password must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character." 
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email is already registered. Please login or use a different email." });
    }


    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const checkUser = await User.find();

    let newUser;
    if (checkUser.length == 0) {
        newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin"
    });
}
     else{
     newUser = await User.create({
      name,
      email,
      password: hashedPassword
    });
     }


    // send OTP via email
    res.status(201).json({
      message: "User registered successfully.",
      userId: newUser._id,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


// LOGIN USER
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Try comparison with detailed logging
    const isMatch = await bcrypt.compare(password, user.password);
    console.log("bcrypt.compare result:", isMatch);

    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ LOGOUT USER
export const logout = async (req, res) => {
  try {
    // If using frontend token storage, just respond success
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
