import mongoose from "mongoose";

const hotelApplicationSchema = new mongoose.Schema({
  // Owner Information
  full_name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  experience_years: {
    type: Number,
    required: true,
    min: 0
  },
  
  // Hotel Information
  hotel_name: {
    type: String,
    required: true,
    trim: true
  },
  hotel_type: {
    type: String,
    required: true,
    enum: ['Luxury', 'Resort', 'Business', 'Boutique', 'Lodge', 'Inn', 'Family']
  },
  hotel_location: {
    type: String,
    required: true,
    trim: true
  },
  number_of_rooms: {
    type: Number,
    required: true,
    min: 1
  },
  description: {
    type: String,
    required: true
  },
  hotel_image: {
    type: String,
    required: true
  },
  
  // Business Documentation
  business_license: {
    type: String,
    required: true,
    trim: true
  },
  tax_id: {
    type: String,
    required: true,
    trim: true
  },
  
  // Status and Workflow
  status: {
    type: String,
    enum: ['pending', 'approved', 'declined'],
    default: 'pending'
  },
  application_date: {
    type: Date,
    default: Date.now
  },
  approved_date: {
    type: Date,
    default: null
  },
  declined_date: {
    type: Date,
    default: null
  },
  decline_reason: {
    type: String,
    default: null
  },
  
  // Admin Actions
  approved_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  declined_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  admin_notes: {
    type: String,
    default: null
  },
  
  // Created Hotel Reference (after approval)
  created_hotel_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    default: null
  }
}, {
  timestamps: true
});

// Indexes for better query performance
hotelApplicationSchema.index({ status: 1 });
hotelApplicationSchema.index({ email: 1 });
hotelApplicationSchema.index({ application_date: -1 });
hotelApplicationSchema.index({ hotel_name: 1 });

export default mongoose.model("HotelApplication", hotelApplicationSchema);
