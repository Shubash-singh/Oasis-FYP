import Booking from "../models/booking.model.js";
import Room from "../models/room.model.js";
import Hotel from "../models/hotel.model.js";
import Notification from "../models/notification.model.js";
import { sendNotification } from "../socket/socket.js";
import mongoose from "mongoose";
import {
  parseBookingDates,
  isRoomAvailableForDates,
  findAvailableRoomAtHotel,
  getHotelRoomCapacity,
  isHotelPackedForDates,
  syncHotelAvailableRooms,
  usesPhysicalRoomInventory,
} from "../utils/availability.js";

const PACKED_MESSAGE = "Rooms are packed for the selected dates";

// Create a new booking
export const createBooking = async (req, res) => {
  try {
    const { room_id, check_in, check_out, guests, total_amount, special_requests, fullName, email, phone } = req.body;
    const user_id = req.user.id;

    const { checkInDate, checkOutDate, error: dateError } = parseBookingDates(check_in, check_out);
    if (dateError) {
      return res.status(400).json({ message: dateError });
    }

    let room = await Room.findById(room_id);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    const hotelPacked = await isHotelPackedForDates(
      room.hotel_id,
      checkInDate,
      checkOutDate
    );

    if (hotelPacked) {
      return res.status(400).json({ message: PACKED_MESSAGE });
    }

    let assignedRoom = room;
    const physicalInventory = await usesPhysicalRoomInventory(room.hotel_id);

    if (physicalInventory) {
      const requestedRoomAvailable = await isRoomAvailableForDates(
        room._id,
        checkInDate,
        checkOutDate
      );

      if (!requestedRoomAvailable) {
        const alternateRoom = await findAvailableRoomAtHotel(
          room.hotel_id,
          checkInDate,
          checkOutDate,
          room._id
        );

        if (!alternateRoom) {
          return res.status(400).json({ message: PACKED_MESSAGE });
        }

        assignedRoom = alternateRoom;
      }
    }

    const newBooking = new Booking({
      user_id,
      room_id: assignedRoom._id,
      check_in,
      check_out,
      guests,
      total_amount,
      special_requests,
      profiles: {
        full_name: fullName,
        email,
        phone
      }
    });

    const savedBooking = await newBooking.save();

    await syncHotelAvailableRooms(room.hotel_id, checkInDate, checkOutDate);

    // Notify Hotel Owner about new booking
    try {
      const hotel = await Hotel.findById(assignedRoom.hotel_id);
      if (hotel && hotel.owner_id) {
        const notificationData = {
          recipient: hotel.owner_id,
          type: "booking",
          title: "New Booking Received",
          message: `A new booking has been made for ${assignedRoom.room_number || 'Room'} at ${hotel.hotel_name}.`,
          data: { bookingId: savedBooking._id, hotelId: hotel._id }
        };
        const notification = new Notification(notificationData);
        await notification.save();
        sendNotification(hotel.owner_id, notification);
      }
    } catch (err) {
      console.error("Error sending notification to owner:", err);
    }

    const response = savedBooking.toObject();
    if (assignedRoom._id.toString() !== room_id.toString()) {
      response.assigned_room = {
        _id: assignedRoom._id,
        room_number: assignedRoom.room_number,
        room_type: assignedRoom.room_type,
      };
      response.message = `Room ${room.room_number || room.room_type} was unavailable; assigned Room ${assignedRoom.room_number} instead.`;
    }

    res.status(201).json(response);

  } catch (error) {
    console.error("Error creating booking:", error);
    res.status(500).json({ message: "Server error creating booking" });
  }
};

// Get bookings for the authenticated user
export const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user_id: req.user.id })
      .populate({
        path: "room_id",
        populate: { path: "hotel_id" }
      })
      .sort({ createdAt: -1 });
    res.status(200).json(bookings);
  } catch (error) {
    console.error("Error fetching user bookings:", error);
    res.status(500).json({ message: "Server error fetching bookings" });
  }
};

// Get bookings for the owner's hotels
export const getOwnerBookings = async (req, res) => {
  try {
    // 1. Find all rooms owned by the user (through hotels)
    // This is complex because Room -> Hotel -> Owner(User)
    // We need to find hotels owned by user, then rooms in those hotels, then bookings for those rooms.
    
    // Easier approach: Populate room_id and filter in memory or separate queries.
    // Let's assume we can filter by rooms that belong to hotels owned by req.user.id
    
    // Step 1: Find hotels owned by user
    // We need the Hotel model imported to do this efficiently or use aggregate
    // Importing Hotel model here to keep it self-contained
    // BUT wait, Room model has `hotel_id`. We can check if the hotel of the room matches owner.
    
    // Let's fetch all bookings with populated room and its hotel
    const bookings = await Booking.find()
      .populate({
        path: 'room_id',
        populate: {
          path: 'hotel_id',
          match: { owner_id: req.user.id } // Filter rooms where hotel owner is req.user.id
        }
      })
      .populate('user_id', 'name email')
      .sort({ createdAt: -1 });

    // Filter out bookings where room_id or hotel_id is null (because match failed)
    const ownerBookings = bookings.filter(booking => booking.room_id && booking.room_id.hotel_id);

    res.status(200).json(ownerBookings);
  } catch (error) {
    console.error("Error fetching owner bookings:", error);
    res.status(500).json({ message: "Server error fetching owner bookings" });
  }
};

// Update booking status
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const booking = await Booking.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Notify Guest about status change
    try {
        const notificationData = {
          recipient: booking.user_id,
          type: "booking",
          title: `Booking ${status.charAt(0).toUpperCase() + status.slice(1)}`,
          message: `Your booking status has been updated to ${status}.`,
          data: { bookingId: booking._id }
        };
        const notification = new Notification(notificationData);
        await notification.save();
        sendNotification(booking.user_id, notification);
    } catch (err) {
        console.error("Error sending notification to guest:", err);
    }

    const room = await Room.findById(booking.room_id);
    if (room) {
      await syncHotelAvailableRooms(
        room.hotel_id,
        booking.check_in,
        booking.check_out
      );
    }

    res.status(200).json(booking);
  } catch (error) {
    console.error("Error updating booking status:", error);
    res.status(500).json({ message: "Server error updating booking status" });
  }
};

// Get single booking by ID
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate({
        path: "room_id",
        populate: { path: "hotel_id" }
      })
      .populate("user_id", "name email"); // Populate user details if needed

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Check authorization: User must own the booking OR be the owner of the hotel
    // For now, allow if it's the user's booking
    if (booking.user_id._id.toString() !== req.user.id) {
       // Check if owner... (skipping for now for simplicity, can add later)
       // return res.status(403).json({ message: "Not authorized" });
    }

    res.status(200).json(booking);
  } catch (error) {
    console.error("Error fetching booking details:", error);
    res.status(500).json({ message: "Server error fetching booking details" });
  }
};

// Get all bookings (Admin)
export const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate({
                path: 'room_id',
                populate: { path: 'hotel_id' }
            })
            .populate('user_id', 'name email')
            .sort({ createdAt: -1 });
        res.status(200).json(bookings);
    } catch (error) {
        console.error("Error fetching all bookings:", error);
        res.status(500).json({ message: "Server error fetching all bookings" });
    }
}

// Get unique guests for an owner
export const getOwnerGuests = async (req, res) => {
  try {
    const ownerId = req.user.id;
    
    // Aggregate to find unique users who booked rooms in owner's hotels
    const guests = await Booking.aggregate([
      // 1. Join with rooms to get hotel_id
      {
        $lookup: {
          from: 'rooms',
          localField: 'room_id',
          foreignField: '_id',
          as: 'room'
        }
      },
      { $unwind: '$room' },
      
      // 2. Join with hotels to check owner_id
      {
        $lookup: {
          from: 'hotels',
          localField: 'room.hotel_id',
          foreignField: '_id',
          as: 'hotel'
        }
      },
      { $unwind: '$hotel' },
      
      // 3. Filter by owner
      { $match: { 'hotel.owner_id': new mongoose.Types.ObjectId(ownerId) } },
      
      // 4. Group by user_id to aggregate guest stats
      {
        $group: {
          _id: '$user_id',
          booking_count: { $sum: 1 },
          total_spent: { $sum: '$total_amount' },
          first_booking: { $min: '$createdAt' }
        }
      },
      
      // 5. Join with users to get guest details
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      
      // 6. Project clean output
      {
        $project: {
          id: '$_id',
          full_name: '$user.name',
          email: '$user.email',
          phone: '$user.phone',
          created_at: '$user.createdAt',
          booking_count: 1,
          total_spent: 1
        }
      },
      
      // 7. Sort by booking count or total spent
      { $sort: { booking_count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: guests
    });
  } catch (error) {
    console.error("Error fetching owner guests:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error fetching guests" 
    });
  }
};

// Get all unique guests (Admin)
export const getAdminGuests = async (req, res) => {
  try {
    const guests = await Booking.aggregate([
      {
        $group: {
          _id: '$user_id',
          booking_count: { $sum: 1 },
          total_spent: { $sum: '$total_amount' },
          first_booking: { $min: '$createdAt' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          id: '$_id',
          full_name: '$user.name',
          email: '$user.email',
          phone: '$user.phone',
          created_at: '$user.createdAt',
          booking_count: 1,
          total_spent: 1
        }
      },
      { $sort: { total_spent: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: guests
    });
  } catch (error) {
    console.error("Error fetching admin guests:", error);
    res.status(500).json({ 
      success: false, 
      message: "Server error fetching guests" 
    });
  }
};

// Cancel a booking (User cancellation)
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Find the booking
    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Verify authorization: User must own the booking
    if (booking.user_id.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized to cancel this booking" });
    }

    // Rule: If payment is completed, prevent cancellation and request direct hotel contact
    if (booking.payment_status === "completed") {
      return res.status(400).json({ 
        message: "Contact hotel for cancellation and refund" 
      });
    }

    // If payment is pending or failed, cancel easily
    booking.status = "cancelled";
    await booking.save();

    // Notify hotel owner about the cancellation
    try {
      const room = await Room.findById(booking.room_id);
      if (room) {
        const hotel = await Hotel.findById(room.hotel_id);
        if (hotel && hotel.owner_id) {
          const notificationData = {
            recipient: hotel.owner_id,
            type: "booking",
            title: "Booking Cancelled by Guest",
            message: `Booking for Room ${room.room_number || 'Room'} has been cancelled by the guest.`,
            data: { bookingId: booking._id, hotelId: hotel._id }
          };
          const notification = new Notification(notificationData);
          await notification.save();
          sendNotification(hotel.owner_id, notification);
        }
      }
    } catch (err) {
      console.error("Error sending cancellation notification to owner:", err);
    }

    const cancelledRoom = await Room.findById(booking.room_id);
    if (cancelledRoom) {
      await syncHotelAvailableRooms(
        cancelledRoom.hotel_id,
        booking.check_in,
        booking.check_out
      );
    }

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: booking
    });

  } catch (error) {
    console.error("Error cancelling booking:", error);
    res.status(500).json({ message: "Server error cancelling booking" });
  }
};
