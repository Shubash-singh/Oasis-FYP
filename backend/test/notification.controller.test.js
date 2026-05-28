import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { getUserNotifications, markAsRead, markAllAsRead, deleteNotification } from "../controller/notification.controller.js";
import Notification from "../models/notification.model.js";

describe("Notification Controller Unit Tests", () => {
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

  describe("getUserNotifications", () => {
    it("should return up to 50 sorted notifications for logged-in user", async () => {
      const mockNotifications = [{ _id: "notif1", recipient: "mockUserId", title: "Test" }];
      
      const sortMock = jest.fn().mockReturnThis();
      const limitMock = jest.fn().mockResolvedValue(mockNotifications);
      
      jest.spyOn(Notification, "find").mockReturnValue({
        sort: sortMock,
        limit: limitMock
      });

      await getUserNotifications(req, res);

      expect(Notification.find).toHaveBeenCalledWith({ recipient: "mockUserId" });
      expect(sortMock).toHaveBeenCalledWith({ createdAt: -1 });
      expect(limitMock).toHaveBeenCalledWith(50);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockNotifications
      });
    });
  });

  describe("markAsRead", () => {
    it("should fail 404 if notification not found or recipient mismatch", async () => {
      req.params = { id: "nonexistentNotif" };
      jest.spyOn(Notification, "findOneAndUpdate").mockResolvedValue(null);

      await markAsRead(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ success: false, message: "Notification not found" });
    });

    it("should succeed 200 and return read notification", async () => {
      req.params = { id: "notif123" };
      const mockNotif = { _id: "notif123", recipient: "mockUserId", read: true };
      jest.spyOn(Notification, "findOneAndUpdate").mockResolvedValue(mockNotif);

      await markAsRead(req, res);

      expect(Notification.findOneAndUpdate).toHaveBeenCalledWith(
        { _id: "notif123", recipient: "mockUserId" },
        { read: true },
        { new: true }
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockNotif
      });
    });
  });

  describe("markAllAsRead", () => {
    it("should succeed 200 after marking all unread notifications read", async () => {
      jest.spyOn(Notification, "updateMany").mockResolvedValue({ modifiedCount: 3 });

      await markAllAsRead(req, res);

      expect(Notification.updateMany).toHaveBeenCalledWith(
        { recipient: "mockUserId", read: false },
        { read: true }
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "All notifications marked as read"
      });
    });
  });

  describe("deleteNotification", () => {
    it("should successfully delete notification and return 200", async () => {
      req.params = { id: "notif123" };
      jest.spyOn(Notification, "findOneAndDelete").mockResolvedValue({ _id: "notif123" });

      await deleteNotification(req, res);

      expect(Notification.findOneAndDelete).toHaveBeenCalledWith({ _id: "notif123", recipient: "mockUserId" });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Notification deleted"
      });
    });
  });
});
