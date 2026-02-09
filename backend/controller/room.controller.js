import Room from "../models/room.model.js";
import Hotel from "../models/hotel.model.js";

// Get Owner's Rooms
export const getOwnerRooms = async (req, res) => {
  try {
    const ownerId = req.user.id;

    // First get the owner's hotel
    const hotel = await Hotel.findOne({ owner_id: ownerId, status: 'active' });

    if (!hotel) {
      return res.status(200).json({
        success: true,
        data: {
          hotel: null,
          rooms: []
        }
      });
    }

    // Get rooms for the hotel
    const rooms = await Room.find({ hotel_id: hotel._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        hotel: {
          id: hotel._id,
          name: hotel.hotel_name,
          location: hotel.location,
          status: hotel.status
        },
        rooms
      }
    });
  } catch (error) {
    console.error("Get owner rooms error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Get Single Room
export const getRoomById = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Verify owner has a hotel
    const hotel = await Hotel.findOne({ owner_id: ownerId });
    if (!hotel) {
      return res.status(404).json({ 
        success: false,
        message: "Hotel not found" 
      });
    }

    const room = await Room.findOne({ _id: id, hotel_id: hotel._id });

    if (!room) {
      return res.status(404).json({ 
        success: false,
        message: "Room not found" 
      });
    }

    res.status(200).json({
      success: true,
      data: room
    });
  } catch (error) {
    console.error("Get room error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Create Room
export const createRoom = async (req, res) => {
  try {
    const ownerId = req.user.id;
    const {
      room_number,
      room_type,
      price_per_night,
      capacity,
      size,
      description,
      amenities,
      is_available
    } = req.body;

    // Get owner's hotel
    const hotel = await Hotel.findOne({ owner_id: ownerId, status: 'active' });
    if (!hotel) {
      return res.status(404).json({ 
        success: false,
        message: "You must have an active hotel to add rooms" 
      });
    }

    // Check for duplicate room number in this hotel
    const existingRoom = await Room.findOne({ 
      hotel_id: hotel._id, 
      room_number: room_number 
    });
    
    if (existingRoom) {
      return res.status(400).json({ 
        success: false,
        message: `Room number ${room_number} already exists in your hotel` 
      });
    }

    // Handle image
    let primaryImage = null;
    let images = [];
    if (req.file) {
      primaryImage = `/uploads/rooms/${req.file.filename}`;
      images = [primaryImage];
    }

    // Parse amenities if it's a string
    let parsedAmenities = [];
    if (amenities) {
      if (typeof amenities === 'string') {
        parsedAmenities = amenities.split(',').map(a => a.trim()).filter(a => a);
      } else if (Array.isArray(amenities)) {
        parsedAmenities = amenities;
      }
    }

    // Create room
    const room = await Room.create({
      hotel_id: hotel._id,
      room_number,
      room_type,
      price_per_night: Number(price_per_night),
      capacity: Number(capacity) || 2,
      size: size || null,
      description: description || null,
      amenities: parsedAmenities,
      primary_image: primaryImage,
      images,
      is_available: is_available !== 'false' && is_available !== false,
      status: 'active'
    });

    res.status(201).json({
      success: true,
      message: "Room created successfully",
      data: room
    });
  } catch (error) {
    console.error("Create room error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Update Room
export const updateRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Get owner's hotel
    const hotel = await Hotel.findOne({ owner_id: ownerId });
    if (!hotel) {
      return res.status(404).json({ 
        success: false,
        message: "Hotel not found" 
      });
    }

    // Check if room exists and belongs to owner's hotel
    const room = await Room.findOne({ _id: id, hotel_id: hotel._id });
    if (!room) {
      return res.status(404).json({ 
        success: false,
        message: "Room not found" 
      });
    }

    // Build update data
    const updateData = { ...req.body };

    // Handle image upload
    if (req.file) {
      updateData.primary_image = `/uploads/rooms/${req.file.filename}`;
      updateData.$push = { images: updateData.primary_image };
    }

    // Parse amenities if string
    if (updateData.amenities && typeof updateData.amenities === 'string') {
      updateData.amenities = updateData.amenities.split(',').map(a => a.trim()).filter(a => a);
    }

    // Convert numeric fields
    if (updateData.price_per_night) {
      updateData.price_per_night = Number(updateData.price_per_night);
    }
    if (updateData.capacity) {
      updateData.capacity = Number(updateData.capacity);
    }

    // Handle boolean
    if (updateData.is_available !== undefined) {
      updateData.is_available = updateData.is_available !== 'false' && updateData.is_available !== false;
    }

    const updatedRoom = await Room.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Room updated successfully",
      data: updatedRoom
    });
  } catch (error) {
    console.error("Update room error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Delete Room
export const deleteRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerId = req.user.id;

    // Get owner's hotel
    const hotel = await Hotel.findOne({ owner_id: ownerId });
    if (!hotel) {
      return res.status(404).json({ 
        success: false,
        message: "Hotel not found" 
      });
    }

    // Check if room exists and belongs to owner's hotel
    const room = await Room.findOne({ _id: id, hotel_id: hotel._id });
    if (!room) {
      return res.status(404).json({ 
        success: false,
        message: "Room not found" 
      });
    }

    // Delete the room
    await Room.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Room deleted successfully"
    });
  } catch (error) {
    console.error("Delete room error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Get All Public Rooms (for users to browse)
export const getPublicRooms = async (req, res) => {
  try {
    const { 
      search = '', 
      room_type = '',
      price_min = '',
      price_max = '',
      capacity = '',
      page = 1, 
      limit = 12
    } = req.query;

    // Build query - only show available rooms from active hotels
    let query = { 
      is_available: true,
      status: 'active'
    };

    if (room_type) {
      query.room_type = room_type;
    }

    if (price_min || price_max) {
      query.price_per_night = {};
      if (price_min) query.price_per_night.$gte = Number(price_min);
      if (price_max) query.price_per_night.$lte = Number(price_max);
    }

    if (capacity) {
      query.capacity = { $gte: Number(capacity) };
    }

    // Calculate pagination
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // Get rooms with hotel info
    let rooms = await Room.find(query)
      .populate({
        path: 'hotel_id',
        select: 'hotel_name location primary_image average_rating status owner_id',
        match: { status: 'active' }
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    // Filter out rooms where hotel is not active (null after populate match)
    rooms = rooms.filter(room => room.hotel_id !== null);

    // Apply search on room name/description or hotel name/location
    if (search) {
      const searchLower = search.toLowerCase();
      rooms = rooms.filter(room => 
        room.room_type.toLowerCase().includes(searchLower) ||
        room.description?.toLowerCase().includes(searchLower) ||
        room.hotel_id?.hotel_name?.toLowerCase().includes(searchLower) ||
        room.hotel_id?.location?.toLowerCase().includes(searchLower)
      );
    }

    // Get total count
    const totalItems = await Room.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        rooms,
        pagination: {
          current_page: pageNum,
          total_pages: Math.ceil(totalItems / limitNum),
          total_items: totalItems,
          items_per_page: limitNum
        }
      }
    });
  } catch (error) {
    console.error("Get public rooms error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Get Rooms by Hotel ID (public)
export const getHotelRooms = async (req, res) => {
  try {
    const { hotelId } = req.params;

    // Check if hotel exists and is active
    const hotel = await Hotel.findOne({ _id: hotelId, status: 'active' });
    if (!hotel) {
      return res.status(404).json({ 
        success: false,
        message: "Hotel not found" 
      });
    }

    // Get available rooms for the hotel
    const rooms = await Room.find({ 
      hotel_id: hotelId,
      is_available: true,
      status: 'active'
    }).sort({ room_type: 1, price_per_night: 1 });

    res.status(200).json({
      success: true,
      data: {
        hotel: {
          id: hotel._id,
          name: hotel.hotel_name,
          location: hotel.location,
          primary_image: hotel.primary_image,
          owner_id: hotel.owner_id
        },
        rooms
      }
    });
  } catch (error) {
    console.error("Get hotel rooms error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Get Single Public Room by ID
export const getPublicRoomById = async (req, res) => {
  try {
    const { id } = req.params;

    const room = await Room.findOne({ 
      _id: id, 
      is_available: true, 
      status: 'active' 
    }).populate({
      path: 'hotel_id',
      select: 'hotel_name location primary_image average_rating status owner_id',
      match: { status: 'active' }
    });

    if (!room) {
      return res.status(404).json({ 
        success: false,
        message: "Room not found" 
      });
    }

    // Check if hotel is active (populated)
    if (!room.hotel_id) {
      return res.status(404).json({ 
        success: false,
        message: "Hotel not found or inactive" 
      });
    }

    res.status(200).json({
      success: true,
      data: room
    });
  } catch (error) {
    console.error("Get public room error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};
// Get All Rooms (Admin)
export const getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.find()
      .populate({
        path: 'hotel_id',
        select: 'hotel_name location status'
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: rooms
    });
  } catch (error) {
    console.error("Get all rooms admin error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};
