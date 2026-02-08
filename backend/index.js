import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/mongos.config.js";
import user_route from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import hotelApplicationRoutes from "./routes/hotelApplicationRoutes.js";
import hotelRoutes from "./routes/hotelRoutes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));
app.use('/images', express.static(path.join(__dirname, 'public/images')));

app.get("/", (req, res) => res.send("Hotel API running"));
app.use("/api/auth", user_route);
app.use("/api/users", userRoutes);
app.use("/api/hotel-applications", hotelApplicationRoutes);
app.use("/api/hotels", hotelRoutes);

app.listen(5000, () => {
  connectDB();
  console.log("Server running on port 5000");
});
