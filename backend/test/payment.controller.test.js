import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { initiateKhaltiPayment, verifyKhaltiPayment } from "../controller/payment.controller.js";
import Booking from "../models/booking.model.js";
import Room from "../models/room.model.js";
import axios from "axios";

describe("Payment Controller Unit Tests", () => {
  let req, res;

  beforeEach(() => {
    jest.restoreAllMocks();
    jest.spyOn(Room, "findById").mockResolvedValue(null);
    req = {
      user: { name: "Subash Singh", email: "subash@gmail.com" },
      body: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
  });

  describe("initiateKhaltiPayment", () => {
    it("should fail 400 if bookingId or amount is missing", async () => {
      req.body = { amount: 150 };
      await initiateKhaltiPayment(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ success: false, message: "Booking ID and amount are required" });
    });

    it("should fail 404 if booking not found", async () => {
      req.body = { bookingId: "nonexistentBooking", amount: 150 };
      jest.spyOn(Booking, "findById").mockResolvedValue(null);

      await initiateKhaltiPayment(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ success: false, message: "Booking not found" });
    });

    it("should succeed 200 and return pidx data on successful Khalti initiation", async () => {
      req.body = { bookingId: "booking123", amount: 150 };
      jest.spyOn(Booking, "findById").mockResolvedValue({
        _id: "booking123",
        profiles: { full_name: "Subash Singh", email: "subash@gmail.com", phone: "9876543210" }
      });
      
      jest.spyOn(axios, "post").mockResolvedValue({
        data: { pidx: "khaltiPidx123", payment_url: "https://khalti.com/pay" }
      });
      jest.spyOn(Booking, "findByIdAndUpdate").mockResolvedValue(true);

      await initiateKhaltiPayment(req, res);

      expect(axios.post).toHaveBeenCalled();
      expect(Booking.findByIdAndUpdate).toHaveBeenCalledWith("booking123", { pidx: "khaltiPidx123" });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: { pidx: "khaltiPidx123", payment_url: "https://khalti.com/pay" }
      });
    });
  });

  describe("verifyKhaltiPayment", () => {
    it("should fail 400 if pidx is missing", async () => {
      req.body = {};
      await verifyKhaltiPayment(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ success: false, message: "pidx is required" });
    });

    it("should succeed 200 and update booking when Khalti status is Completed", async () => {
      req.body = { pidx: "khaltiPidx123" };
      
      jest.spyOn(axios, "post").mockResolvedValue({
        data: { status: "Completed", transaction_id: "txn12345" }
      });
      
      const mockUpdatedBooking = { _id: "booking123", payment_status: "completed", status: "confirmed" };
      jest.spyOn(Booking, "findOneAndUpdate").mockResolvedValue(mockUpdatedBooking);

      await verifyKhaltiPayment(req, res);

      expect(axios.post).toHaveBeenCalled();
      expect(Booking.findOneAndUpdate).toHaveBeenCalledWith(
        { pidx: "khaltiPidx123" },
        { payment_status: "completed", status: "confirmed", transaction_id: "txn12345" },
        { new: true }
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Payment verified successfully",
        data: mockUpdatedBooking
      });
    });

    it("should fail 400 when Khalti status is not Completed", async () => {
      req.body = { pidx: "khaltiPidx123" };
      
      jest.spyOn(axios, "post").mockResolvedValue({
        data: { status: "Failed" }
      });
      jest.spyOn(Booking, "findOneAndUpdate").mockResolvedValue(null);
      
      await verifyKhaltiPayment(req, res);

      expect(Booking.findOneAndUpdate).toHaveBeenCalledWith(
        { pidx: "khaltiPidx123" },
        { payment_status: "failed" }
      );
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Payment verification failed or pending",
        status: "Failed"
      });
    });
  });
});
