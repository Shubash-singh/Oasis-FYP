import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
  // Hotel Reference
  hotel_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: true
  },
  
  // Room Basic Information
  room_number: {
    type: String,
    required: true,
    trim: true
  },
  room_type: {
    type: String,
    required: true,
    enum: ['Standard', 'Deluxe', 'Suite', 'Presidential']
  },
  price_per_night: {
    type: Number,
    required: true,
    min: 0
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
    default: 2
  },
  size: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  
  // Amenities
  amenities: [{
    type: String
  }],
  
  // Images
  images: [{
    type: String
  }],
  primary_image: {
    type: String
  },
  
  // Availability
  is_available: {
    type: Boolean,
    default: true
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'maintenance', 'inactive', 'booked'],
    default: 'active'
  }
}, {
  timestamps: true
});

// Indexes
roomSchema.index({ hotel_id: 1 });
roomSchema.index({ room_type: 1 });
roomSchema.index({ is_available: 1 });
roomSchema.index({ status: 1 });
roomSchema.index({ price_per_night: 1 });

// Compound index for unique room number per hotel
roomSchema.index({ hotel_id: 1, room_number: 1 }, { unique: true });

export default mongoose.model("Room", roomSchema);
