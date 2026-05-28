import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { getAllRooms, getPublicRooms, createRoom, deleteRoom } from "../controller/room.controller.js";
import Room from "../models/room.model.js";
import Hotel from "../models/hotel.model.js";

describe("Room Controller Unit Tests", () => {
  let req, res;

  beforeEach(() => {
    jest.restoreAllMocks();
    req = {
      user: { id: "mockOwnerId" },
      params: {},
      query: {},
      body: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
  });

  describe("getAllRooms (Admin)", () => {
    it("should return 200 and all rooms with hotel populates", async () => {
      const mockRooms = [
        { _id: "room1", room_number: "101", price_per_night: 150 },
        { _id: "room2", room_number: "102", price_per_night: 200 }
      ];
      
      const populateMock = jest.fn().mockReturnThis();
      const sortMock = jest.fn().mockResolvedValue(mockRooms);
      jest.spyOn(Room, "find").mockReturnValue({
        populate: populateMock,
        sort: sortMock
      });

      await getAllRooms(req, res);

      expect(Room.find).toHaveBeenCalled();
      expect(populateMock).toHaveBeenCalledWith({
        path: "hotel_id",
        select: "hotel_name location status"
      });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockRooms
      });
    });
  });

  describe("getPublicRooms", () => {
    it("should fetch active public rooms matching query criteria", async () => {
      const mockRooms = [
        { _id: "room1", room_type: "Deluxe", price_per_night: 120, hotel_id: { status: "active" } }
      ];
      
      const populateMock = jest.fn().mockReturnThis();
      const sortMock = jest.fn().mockReturnThis();
      const skipMock = jest.fn().mockReturnThis();
      const limitMock = jest.fn().mockResolvedValue(mockRooms);
      
      jest.spyOn(Room, "find").mockReturnValue({
        populate: populateMock,
        sort: sortMock,
        skip: skipMock,
        limit: limitMock
      });
      jest.spyOn(Room, "countDocuments").mockResolvedValue(1);

      await getPublicRooms(req, res);

      expect(Room.find).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: true,
        data: expect.objectContaining({
          rooms: mockRooms,
          pagination: expect.any(Object)
        })
      }));
    });
  });

  describe("createRoom", () => {
    it("should fail 404 if active hotel is not found for owner", async () => {
      jest.spyOn(Hotel, "findOne").mockResolvedValue(null);

      await createRoom(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "You must have an active hotel to add rooms"
      });
    });

    it("should successfully create room and return 201", async () => {
      req.body = { room_number: "204", room_type: "Suite", price_per_night: "250" };
      jest.spyOn(Hotel, "findOne").mockResolvedValue({ _id: "mockHotelId", status: "active" });
      jest.spyOn(Room, "findOne").mockResolvedValue(null);
      jest.spyOn(Room, "create").mockResolvedValue({ _id: "newRoomId", room_number: "204", room_type: "Suite" });

      await createRoom(req, res);

      expect(Room.create).toHaveBeenCalledWith(expect.objectContaining({
        room_number: "204",
        room_type: "Suite",
        price_per_night: 250
      }));
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Room created successfully",
        data: { _id: "newRoomId", room_number: "204", room_type: "Suite" }
      });
    });
  });

  describe("deleteRoom", () => {
    it("should successfully delete the room and return 200", async () => {
      req.params = { id: "roomToDelete" };
      jest.spyOn(Hotel, "findOne").mockResolvedValue({ _id: "mockHotelId" });
      jest.spyOn(Room, "findOne").mockResolvedValue({ _id: "roomToDelete", hotel_id: "mockHotelId" });
      jest.spyOn(Room, "findByIdAndDelete").mockResolvedValue(true);

      await deleteRoom(req, res);

      expect(Room.findByIdAndDelete).toHaveBeenCalledWith("roomToDelete");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Room deleted successfully"
      });
    });
  });
});
