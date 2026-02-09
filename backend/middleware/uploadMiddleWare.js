// uploadMiddleware.js
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// Fix __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure upload directory exists for profiles
export const uploadDir = path.join(__dirname, "../public/images/profiles");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Ensure upload directory exists for hotels
export const hotelUploadDir = path.join(__dirname, "../public/uploads/hotels");
if (!fs.existsSync(hotelUploadDir)) {
  fs.mkdirSync(hotelUploadDir, { recursive: true });
}

// Ensure upload directory exists for rooms
export const roomUploadDir = path.join(__dirname, "../public/uploads/rooms");
if (!fs.existsSync(roomUploadDir)) {
  fs.mkdirSync(roomUploadDir, { recursive: true });
}

// Configure storage for profiles
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const fileExtension = path.extname(file.originalname).toLowerCase();
    const userId = req.user?.id || req.params.userId || 'user';
    cb(null, `profile-${userId}-${uniqueSuffix}${fileExtension}`);
  }
});

// Configure storage for hotels
const hotelStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, hotelUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const fileExtension = path.extname(file.originalname).toLowerCase();
    cb(null, `hotel-${uniqueSuffix}${fileExtension}`);
  }
});

// Configure storage for rooms
const roomStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, roomUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const fileExtension = path.extname(file.originalname).toLowerCase();
    cb(null, `room-${uniqueSuffix}${fileExtension}`);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only JPEG, PNG, and WebP images are allowed."), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 6
  }
});

export const hotelUpload = multer({
  storage: hotelStorage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1
  }
});

export const roomUpload = multer({
  storage: roomStorage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1
  }
});

