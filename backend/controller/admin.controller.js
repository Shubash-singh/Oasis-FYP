import Booking from "../models/booking.model.js";
import Room from "../models/room.model.js";
import User from "../models/user.model.js";
import Hotel from "../models/hotel.model.js";

/**
 * Get platform-wide statistics for the Admin Dashboard
 */
export const getPlatformStats = async (req, res) => {
  try {
    // 1. Total Rooms (Sum of total_rooms in all hotels or count documents in Room model)
    const totalRooms = await Room.countDocuments({ status: 'active' });

    // 2. Total Bookings (Count all documents in Booking model)
    const totalBookings = await Booking.countDocuments();

    // 3. Total Guests (Distinct users who have made at least one booking, or total guests field in bookings)
    // Let's go with total unique users for platform reach
    const totalGuests = await User.countDocuments({ role: 'user' });

    // 4. Total Revenue (Sum of total_amount in non-cancelled bookings)
    const revenueData = await Booking.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, totalRevenue: { $sum: '$total_amount' } } }
    ]);
    const totalRevenue = revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    // 5. Occupancy Rate (Rooms in 'checked_in' status / Total active rooms)
    const checkedInBookings = await Booking.countDocuments({ status: 'checked_in' });
    const occupancyRate = totalRooms > 0 ? Math.round((checkedInBookings / totalRooms) * 100) : 0;

    // 6. Pending Check-ins (Bookings with 'confirmed' status and check_in date is today or future)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const pendingCheckIns = await Booking.countDocuments({ 
      status: 'confirmed',
      check_in: { $gte: today }
    });

    res.status(200).json({
      success: true,
      data: {
        totalRooms,
        totalBookings,
        totalGuests,
        totalRevenue,
        occupancyRate,
        pendingCheckIns
      }
    });
  } catch (error) {
    console.error("Get platform stats error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error fetching platform statistics" 
    });
  }
};
