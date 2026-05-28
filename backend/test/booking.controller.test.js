import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { createBooking, getUserBookings, updateBookingStatus, cancelBooking } from "../controller/booking.controller.js";
import Booking from "../models/booking.model.js";
import Room from "../models/room.model.js";
import Hotel from "../models/hotel.model.js";
import Notification from "../models/notification.model.js";

const ROOM_ID = "507f1f77bcf86cd799439011";
const HOTEL_ID = "507f1f77bcf86cd799439012";
const VALID_DATES = { check_in: "2026-06-01", check_out: "2026-06-05" };

const mockHotelFindById = (hotel = { _id: HOTEL_ID, total_rooms: 30 }) => {
  jest.spyOn(Hotel, "findById").mockResolvedValue(hotel);
};

describe("Booking Controller Unit Tests", () => {
  let req, res;

  beforeEach(() => {
    jest.restoreAllMocks();
    req = {
      user: { id: "mockUserId" },
      params: {},
      body: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
  });

  describe("createBooking", () => {
    it("should fail 404 if room not found", async () => {
      req.body = { room_id: ROOM_ID, ...VALID_DATES };
      jest.spyOn(Room, "findById").mockResolvedValue(null);

      await createBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Room not found" });
    });

    it("should fail 400 if hotel has no rooms left for those dates", async () => {
      req.body = { room_id: ROOM_ID, ...VALID_DATES };
      jest.spyOn(Room, "findById").mockResolvedValue({ _id: ROOM_ID, hotel_id: HOTEL_ID });
      mockHotelFindById({ _id: HOTEL_ID, total_rooms: 3 });
      jest.spyOn(Room, "distinct").mockResolvedValue([ROOM_ID]);
      jest.spyOn(Booking, "countDocuments").mockResolvedValue(3);
      jest.spyOn(Room, "countDocuments").mockResolvedValue(1);
      jest.spyOn(Booking, "updateMany").mockResolvedValue({ modifiedCount: 0 });

      await createBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Rooms are packed for the selected dates",
      });
    });

    it("should succeed 201 when room is available", async () => {
      req.body = {
        room_id: ROOM_ID,
        ...VALID_DATES,
        guests: 2,
        total_amount: 500,
        fullName: "Subash Singh",
        email: "subash@gmail.com",
        phone: "9876543210"
      };

      jest.spyOn(Room, "findById").mockResolvedValue({ _id: ROOM_ID, hotel_id: HOTEL_ID, room_number: "105" });
      jest.spyOn(Room, "distinct").mockResolvedValue([ROOM_ID]);
      jest.spyOn(Booking, "findOne").mockResolvedValue(null);
      jest.spyOn(Booking, "distinct").mockResolvedValue([]);
      jest.spyOn(Booking, "countDocuments").mockResolvedValue(0);
      jest.spyOn(Room, "countDocuments").mockResolvedValue(1);
      jest.spyOn(Booking, "updateMany").mockResolvedValue({ modifiedCount: 0 });
      mockHotelFindById({ _id: HOTEL_ID, hotel_name: "Oasis Gateways", owner_id: "owner123", total_rooms: 5 });
      jest.spyOn(Hotel, "findByIdAndUpdate").mockResolvedValue(true);

      const mockSavedBooking = {
        _id: "newBookingId",
        ...req.body,
        toObject: () => ({ _id: "newBookingId", ...req.body }),
      };
      
      jest.spyOn(Booking.prototype, "save").mockResolvedValue(mockSavedBooking);
      jest.spyOn(Notification.prototype, "save").mockResolvedValue(true);

      await createBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
    });

    it("should allow second booking on same dates when hotel has remaining inventory", async () => {
      req.body = {
        room_id: ROOM_ID,
        check_in: "2026-05-19",
        check_out: "2026-05-20",
        guests: 1,
        total_amount: 100,
        fullName: "Guest Two",
        email: "guest2@test.com",
        phone: "9800000001",
      };

      jest.spyOn(Room, "findById").mockResolvedValue({ _id: ROOM_ID, hotel_id: HOTEL_ID, room_number: "101" });
      mockHotelFindById({ _id: HOTEL_ID, total_rooms: 30, owner_id: "owner123" });
      jest.spyOn(Room, "distinct").mockResolvedValue([ROOM_ID]);
      jest.spyOn(Booking, "countDocuments").mockResolvedValue(1);
      jest.spyOn(Room, "countDocuments").mockResolvedValue(1);
      jest.spyOn(Booking, "findOne").mockResolvedValue({ _id: "existingBooking" });
      jest.spyOn(Booking, "distinct").mockResolvedValue([ROOM_ID]);
      jest.spyOn(Room, "find").mockResolvedValue([{ _id: ROOM_ID, room_number: "101" }]);
      jest.spyOn(Booking, "updateMany").mockResolvedValue({ modifiedCount: 0 });
      jest.spyOn(Hotel, "findByIdAndUpdate").mockResolvedValue(true);

      const mockSavedBooking = {
        _id: "booking2",
        room_id: ROOM_ID,
        toObject: () => ({ _id: "booking2", room_id: ROOM_ID }),
      };
      jest.spyOn(Booking.prototype, "save").mockResolvedValue(mockSavedBooking);
      jest.spyOn(Notification.prototype, "save").mockResolvedValue(true);

      await createBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
    });
  });

  describe("getUserBookings", () => {
    it("should return user's bookings with populated rooms", async () => {
      const mockBookings = [{ _id: "bookingId", total_amount: 500 }];
      const populateMock = jest.fn().mockReturnThis();
      const sortMock = jest.fn().mockResolvedValue(mockBookings);
      
      jest.spyOn(Booking, "find").mockReturnValue({
        populate: populateMock,
        sort: sortMock
      });

      await getUserBookings(req, res);

      expect(Booking.find).toHaveBeenCalledWith({ user_id: "mockUserId" });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockBookings);
    });
  });

  describe("updateBookingStatus", () => {
    it("should update status and sync hotel available room count", async () => {
      req.params = { id: "bookingToUpdate" };
      req.body = { status: "confirmed" };

      const mockBooking = { _id: "bookingToUpdate", room_id: ROOM_ID, user_id: "guest123" };
      jest.spyOn(Booking, "findByIdAndUpdate").mockResolvedValue(mockBooking);
      jest.spyOn(Room, "findById").mockResolvedValue({ _id: ROOM_ID, hotel_id: HOTEL_ID });
      mockHotelFindById({ _id: HOTEL_ID, total_rooms: 5 });
      jest.spyOn(Room, "distinct").mockResolvedValue([ROOM_ID]);
      jest.spyOn(Booking, "countDocuments").mockResolvedValue(0);
      jest.spyOn(Room, "countDocuments").mockResolvedValue(1);
      jest.spyOn(Booking, "updateMany").mockResolvedValue({ modifiedCount: 0 });
      jest.spyOn(Hotel, "findByIdAndUpdate").mockResolvedValue(true);
      jest.spyOn(Notification.prototype, "save").mockResolvedValue(true);

      await updateBookingStatus(req, res);

      expect(Booking.findByIdAndUpdate).toHaveBeenCalledWith("bookingToUpdate", { status: "confirmed" }, { new: true });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockBooking);
    });
  });

  describe("cancelBooking", () => {
    it("should fail 404 if booking not found", async () => {
      req.params = { id: "booking123" };
      jest.spyOn(Booking, "findById").mockResolvedValue(null);

      await cancelBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "Booking not found" });
    });

    it("should fail 403 if user does not own the booking", async () => {
      req.params = { id: "booking123" };
      const mockBooking = { _id: "booking123", user_id: "anotherUser" };
      jest.spyOn(Booking, "findById").mockResolvedValue(mockBooking);

      await cancelBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({ message: "Not authorized to cancel this booking" });
    });

    it("should fail 400 with direct contact message if payment is completed", async () => {
      req.params = { id: "booking123" };
      const mockBooking = { 
        _id: "booking123", 
        user_id: "mockUserId", 
        payment_status: "completed" 
      };
      jest.spyOn(Booking, "findById").mockResolvedValue(mockBooking);

      await cancelBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Contact hotel for cancellation and refund" });
    });

    it("should succeed 200 and cancel booking if payment is pending", async () => {
      req.params = { id: "booking123" };
      const mockBooking = { 
        _id: "booking123", 
        user_id: "mockUserId", 
        room_id: ROOM_ID,
        payment_status: "pending",
        status: "pending",
        save: jest.fn().mockResolvedValue(true)
      };
      jest.spyOn(Booking, "findById").mockResolvedValue(mockBooking);
      jest.spyOn(Room, "findById").mockResolvedValue({ _id: ROOM_ID, hotel_id: HOTEL_ID });
      jest.spyOn(Room, "distinct").mockResolvedValue([ROOM_ID]);
      jest
        .spyOn(Hotel, "findById")
        .mockResolvedValueOnce({
          _id: HOTEL_ID,
          owner_id: "owner123",
          hotel_name: "Test Hotel",
        })
        .mockResolvedValue({ _id: HOTEL_ID, total_rooms: 5 });
      jest.spyOn(Booking, "countDocuments").mockResolvedValue(0);
      jest.spyOn(Room, "countDocuments").mockResolvedValue(1);
      jest.spyOn(Booking, "updateMany").mockResolvedValue({ modifiedCount: 0 });
      jest.spyOn(Hotel, "findByIdAndUpdate").mockResolvedValue(true);
      jest.spyOn(Notification.prototype, "save").mockResolvedValue(true);

      await cancelBooking(req, res);

      expect(mockBooking.status).toBe("cancelled");
      expect(mockBooking.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        message: "Booking cancelled successfully"
      }));
    });
  });
});
