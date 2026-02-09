import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  avatar_url: { type: String, required: false },
  phone: { type: String, required: false },
  password: { type: String, required: true },
  role: { type: String, enum: ["user", "admin", "owner"], default: "user" },
}, { timestamps: true });

export default mongoose.model("User", userSchema);
