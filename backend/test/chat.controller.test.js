import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { getMessages, getConversations } from "../controller/chat.controller.js";
import Message from "../models/message.model.js";
import User from "../models/user.model.js";

describe("Chat Controller Unit Tests", () => {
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

  describe("getMessages", () => {
    it("should return sorted messages between two users", async () => {
      req.params = { id: "chatPartnerId" };
      const mockMessages = [
        { senderId: "mockUserId", receiverId: "chatPartnerId", message: "Hi" },
        { senderId: "chatPartnerId", receiverId: "mockUserId", message: "Hello" }
      ];

      const sortMock = jest.fn().mockResolvedValue(mockMessages);
      jest.spyOn(Message, "find").mockReturnValue({
        sort: sortMock
      });

      await getMessages(req, res);

      expect(Message.find).toHaveBeenCalledWith({
        $or: [
          { senderId: "mockUserId", receiverId: "chatPartnerId" },
          { senderId: "chatPartnerId", receiverId: "mockUserId" }
        ]
      });
      expect(sortMock).toHaveBeenCalledWith({ createdAt: 1 });
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockMessages);
    });
  });

  describe("getConversations", () => {
    it("should fetch all unique users the current user has chatted with", async () => {
      const mockMessages = [
        { senderId: "mockUserId", receiverId: "partner1", createdAt: new Date() },
        { senderId: "partner2", receiverId: "mockUserId", createdAt: new Date() }
      ];

      const sortMock = jest.fn().mockResolvedValue(mockMessages);
      jest.spyOn(Message, "find").mockReturnValue({
        sort: sortMock
      });

      const mockUsers = [
        { _id: "partner1", name: "Partner One" },
        { _id: "partner2", name: "Partner Two" }
      ];
      
      const selectMock = jest.fn().mockResolvedValue(mockUsers);
      jest.spyOn(User, "find").mockReturnValue({
        select: selectMock
      });

      await getConversations(req, res);

      expect(Message.find).toHaveBeenCalledWith({
        $or: [{ senderId: "mockUserId" }, { receiverId: "mockUserId" }]
      });
      expect(User.find).toHaveBeenCalledWith({
        _id: { $in: ["partner1", "partner2"] }
      });
      expect(selectMock).toHaveBeenCalledWith("-password");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(mockUsers);
    });
  });
});
