import Hotel from "../models/hotel.model.js";

// Get Owner's Hotels
export const getOwnerHotels = async (req, res) => {
  try {
    const ownerId = req.user.id; // From auth middleware

    const hotels = await Hotel.find({ owner_id: ownerId })
      .populate('application_id', 'full_name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        hotels
      }
    });
  } catch (error) {
    console.error("Get owner hotels error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Get Single Hotel
export const getHotelById = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    const hotel = await Hotel.findOne({ _id: id, owner_id: ownerId })
      .populate('application_id', 'full_name email phone');

    if (!hotel) {
      return res.status(404).json({ 
        success: false,
        message: "Hotel not found or you don't have access" 
      });
    }

    res.status(200).json({
      success: true,
      data: hotel
    });
  } catch (error) {
    console.error("Get hotel error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Create Hotel (Additional hotel for owner)
export const createHotel = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const {
      hotel_name,
      hotel_type,
      location,
      description,
      total_rooms,
      amenities,
      facilities,
      contact_email,
      contact_phone,
      address,
      check_in_time,
      check_out_time,
      cancellation_policy,
      house_rules
    } = req.body;

    // Validate required fields
    if (!hotel_name || !hotel_type || !location || !description || !total_rooms || 
        !contact_email || !contact_phone) {
      return res.status(400).json({ 
        success: false,
        message: "Required fields are missing" 
      });
    }

    // Check if image was uploaded
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        message: "Hotel image is required" 
      });
    }

    // Get user's approved application to link
    const HotelApplication = (await import("../models/hotelApplication.model.js")).default;
    const application = await HotelApplication.findOne({ 
      email: req.user.email,
      status: 'approved'
    });

    if (!application) {
      return res.status(403).json({ 
        success: false,
        message: "You must have an approved application to add hotels" 
      });
    }

    // Create hotel
    const hotel = await Hotel.create({
      owner_id: ownerId,
      application_id: application._id,
      hotel_name,
      hotel_type,
      location,
      description,
      total_rooms: Number(total_rooms),
      available_rooms: Number(total_rooms),
      primary_image: `/uploads/hotels/${req.file.filename}`,
      images: [`/uploads/hotels/${req.file.filename}`],
      amenities: amenities ? JSON.parse(amenities) : [],
      facilities: facilities ? JSON.parse(facilities) : [],
      contact_email,
      contact_phone,
      address: address ? JSON.parse(address) : {},
      business_license: application.business_license,
      tax_id: application.tax_id,
      check_in_time: check_in_time || '14:00',
      check_out_time: check_out_time || '11:00',
      cancellation_policy: cancellation_policy || 'Free cancellation up to 24 hours before check-in',
      house_rules: house_rules ? JSON.parse(house_rules) : [],
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: "Hotel created successfully",
      data: hotel
    });
  } catch (error) {
    console.error("Create hotel error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Update Hotel
export const updateHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Check if hotel exists and belongs to owner
    const hotel = await Hotel.findOne({ _id: id, owner_id: ownerId });

    if (!hotel) {
      return res.status(404).json({ 
        success: false,
        message: "Hotel not found or you don't have access" 
      });
    }

    // Update fields
    const updateData = { ...req.body };

    // If new image uploaded, update it
    if (req.file) {
      updateData.primary_image = `/uploads/hotels/${req.file.filename}`;
      // Add to images array if not already there
      if (!hotel.images.includes(updateData.primary_image)) {
        updateData.$push = { images: updateData.primary_image };
      }
    }

    // Parse JSON fields if they're strings
    if (typeof updateData.amenities === 'string') {
      updateData.amenities = JSON.parse(updateData.amenities);
    }
    if (typeof updateData.facilities === 'string') {
      updateData.facilities = JSON.parse(updateData.facilities);
    }
    if (typeof updateData.address === 'string') {
      updateData.address = JSON.parse(updateData.address);
    }
    if (typeof updateData.house_rules === 'string') {
      updateData.house_rules = JSON.parse(updateData.house_rules);
    }

    const updatedHotel = await Hotel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Hotel updated successfully",
      data: updatedHotel
    });
  } catch (error) {
    console.error("Update hotel error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Delete Hotel
export const deleteHotel = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Check if hotel exists and belongs to owner
    const hotel = await Hotel.findOne({ _id: id, owner_id: ownerId });

    if (!hotel) {
      return res.status(404).json({ 
        success: false,
        message: "Hotel not found or you don't have access" 
      });
    }

    // Instead of deleting, set status to inactive
    hotel.status = 'inactive';
    await hotel.save();

    // Or if you want to actually delete:
    // await Hotel.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Hotel deleted successfully"
    });
  } catch (error) {
    console.error("Delete hotel error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Get All Hotels (Public - for users to browse)
export const getAllHotels = async (req, res) => {
  try {
    const { 
      search = '', 
      hotel_type = '',
      location = '',
      page = 1, 
      limit = 12,
      sort_by = 'createdAt',
      sort_order = 'desc'
    } = req.query;

    // Build query
    let query = { status: 'active' };
    
    if (hotel_type) {
      query.hotel_type = hotel_type;
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (search) {
      query.$or = [
        { hotel_name: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // Sort order
    const sortOrder = sort_order === 'asc' ? 1 : -1;
    const sortObj = { [sort_by]: sortOrder };

    // Get hotels
    const hotels = await Hotel.find(query)
      .select('-business_license -tax_id') // Don't expose sensitive info
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .populate('owner_id', 'name email');

    // Get total count
    const totalItems = await Hotel.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        hotels,
        pagination: {
          current_page: pageNum,
          total_pages: Math.ceil(totalItems / limitNum),
          total_items: totalItems,
          items_per_page: limitNum
        }
      }
    });
  } catch (error) {
    console.error("Get all hotels error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};
