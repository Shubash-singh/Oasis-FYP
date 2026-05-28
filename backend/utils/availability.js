import Booking from "../models/booking.model.js";
import Room from "../models/room.model.js";
import Hotel from "../models/hotel.model.js";

const ACTIVE_BOOKING_STATUSES = { $nin: ["cancelled", "checked_out"] };

export const parseBookingDates = (check_in, check_out) => {
  const checkInDate = new Date(check_in);
  const checkOutDate = new Date(check_out);

  if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
    return { error: "Invalid check-in or check-out date" };
  }

  if (checkOutDate <= checkInDate) {
    return { error: "Check-out must be after check-in" };
  }

  return { checkInDate, checkOutDate };
};

export const dateOverlapFilter = (checkInDate, checkOutDate) => ({
  check_in: { $lt: checkOutDate },
  check_out: { $gt: checkInDate },
});

export const getHotelRoomCapacity = async (hotelId) => {
  const hotel = await Hotel.findById(hotelId);
  const declaredCapacity = hotel?.total_rooms || 0;

  const activeRoomCount = await Room.countDocuments({
    hotel_id: hotelId,
    status: { $in: ["active", "booked"] },
  });

  return Math.max(declaredCapacity, activeRoomCount);
};

export const usesPhysicalRoomInventory = async (hotelId) => {
  const [capacity, physicalRoomCount] = await Promise.all([
    getHotelRoomCapacity(hotelId),
    Room.countDocuments({
      hotel_id: hotelId,
      status: { $in: ["active", "booked"] },
    }),
  ]);

  return physicalRoomCount > 0 && physicalRoomCount >= capacity;
};

const getHotelRoomIds = async (hotelId) =>
  Room.distinct("_id", { hotel_id: hotelId });

export const getBookedCountForDates = async (hotelId, checkInDate, checkOutDate) => {
  const roomIds = await getHotelRoomIds(hotelId);

  if (roomIds.length === 0) {
    return 0;
  }

  return Booking.countDocuments({
    room_id: { $in: roomIds },
    status: ACTIVE_BOOKING_STATUSES,
    ...dateOverlapFilter(checkInDate, checkOutDate),
  });
};

export const getRoomsRemainingForDates = async (hotelId, checkInDate, checkOutDate) => {
  const capacity = await getHotelRoomCapacity(hotelId);
  const bookedCount = await getBookedCountForDates(hotelId, checkInDate, checkOutDate);
  return Math.max(0, capacity - bookedCount);
};

export const isHotelPackedForDates = async (hotelId, checkInDate, checkOutDate) => {
  const capacity = await getHotelRoomCapacity(hotelId);
  if (capacity <= 0) return true;
  const bookedCount = await getBookedCountForDates(hotelId, checkInDate, checkOutDate);
  return bookedCount >= capacity;
};

export const getBookedRoomIdsForDates = async (hotelId, checkInDate, checkOutDate) => {
  const roomIds = await getHotelRoomIds(hotelId);

  if (roomIds.length === 0) {
    return [];
  }

  return Booking.distinct("room_id", {
    room_id: { $in: roomIds },
    status: ACTIVE_BOOKING_STATUSES,
    ...dateOverlapFilter(checkInDate, checkOutDate),
  });
};

export const isRoomAvailableForDates = async (roomId, checkInDate, checkOutDate) => {
  const overlap = await Booking.findOne({
    room_id: roomId,
    status: ACTIVE_BOOKING_STATUSES,
    ...dateOverlapFilter(checkInDate, checkOutDate),
  });

  return !overlap;
};

export const findAvailableRoomAtHotel = async (
  hotelId,
  checkInDate,
  checkOutDate,
  preferredRoomId = null
) => {
  const rooms = await Room.find({
    hotel_id: hotelId,
    status: { $in: ["active", "booked"] },
  }).sort({ room_number: 1 });

  if (rooms.length === 0) {
    return null;
  }

  const bookedRoomIds = new Set(
    (await getBookedRoomIdsForDates(hotelId, checkInDate, checkOutDate)).map((id) =>
      id.toString()
    )
  );

  for (const candidate of rooms) {
    if (!bookedRoomIds.has(candidate._id.toString())) {
      return candidate;
    }
  }

  return null;
};

/** Mark stays past check-out date as checked_out so inventory is freed. */
export const autoCheckoutExpiredBookings = async (hotelId) => {
  const roomIds = await getHotelRoomIds(hotelId);
  if (roomIds.length === 0) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await Booking.updateMany(
    {
      room_id: { $in: roomIds },
      status: { $in: ["confirmed", "checked_in"] },
      check_out: { $lte: today },
    },
    { $set: { status: "checked_out" } }
  );
};

export const syncHotelAvailableRooms = async (hotelId, checkInDate, checkOutDate) => {
  const capacity = await getHotelRoomCapacity(hotelId);
  if (!capacity) return;

  await autoCheckoutExpiredBookings(hotelId);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const rangeStart = checkInDate || today;
  const rangeEnd = checkOutDate || tomorrow;

  const bookedForRange = await getBookedCountForDates(hotelId, rangeStart, rangeEnd);
  const available = Math.max(0, capacity - bookedForRange);

  await Hotel.findByIdAndUpdate(hotelId, { available_rooms: available });
};
