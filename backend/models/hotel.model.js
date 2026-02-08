import mongoose from "mongoose";

const hotelSchema = new mongoose.Schema({
  // Owner Reference
  owner_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Application Reference
  application_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HotelApplication',
    required: true
  },
  
  // Hotel Basic Information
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
  location: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  
  // Hotel Details
  total_rooms: {
    type: Number,
    required: true,
    min: 1
  },
  available_rooms: {
    type: Number,
    default: function() {
      return this.total_rooms;
    }
  },
  
  // Images
  images: [{
    type: String
  }],
  primary_image: {
    type: String,
    required: true
  },
  
  // Amenities and Features
  amenities: [{
    type: String
  }],
  facilities: [{
    type: String
  }],
  
  // Contact Information
  contact_email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  contact_phone: {
    type: String,
    required: true,
    trim: true
  },
  
  // Address Details
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    postal_code: String
  },
  
  // Business Information
  business_license: {
    type: String,
    required: true
  },
  tax_id: {
    type: String,
    required: true
  },
  
  // Ratings and Reviews
  average_rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  total_reviews: {
    type: Number,
    default: 0
  },
  
  // Price Range (optional)
  price_range: {
    min_price: {
      type: Number,
      default: 0
    },
    max_price: {
      type: Number,
      default: 0
    }
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  
  // Check-in/Check-out times
  check_in_time: {
    type: String,
    default: '14:00'
  },
  check_out_time: {
    type: String,
    default: '11:00'
  },
  
  // Policies
  cancellation_policy: {
    type: String,
    default: 'Free cancellation up to 24 hours before check-in'
  },
  house_rules: [{
    type: String
  }]
}, {
  timestamps: true
});

// Indexes
hotelSchema.index({ owner_id: 1 });
hotelSchema.index({ hotel_name: 1 });
hotelSchema.index({ location: 1 });
hotelSchema.index({ status: 1 });
hotelSchema.index({ average_rating: -1 });

export default mongoose.model("Hotel", hotelSchema);
