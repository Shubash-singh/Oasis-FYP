import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  profile: { type: String, required: false },
  password: { type: String, required: true },
  role: { type: String, enum: ["user", "admin", "owner"], default: "user" },
  isVerified: {type: Boolean, default: false}
});

export default mongoose.model("User", userSchema);
