import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { register, login, logout } from "../controller/auth.controller.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

describe("Auth Controller Unit Tests", () => {
  let req, res;

  beforeEach(() => {
    jest.restoreAllMocks();
    req = {
      body: {}
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
  });

  describe("Register User", () => {
    it("should return 400 if fields are missing", async () => {
      req.body = { name: "Subash Singh", email: "" };
      await register(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "All fields are required" });
    });

    it("should return 400 if email structure is invalid", async () => {
      req.body = { name: "Subash", email: "invalid-email", password: "SecurePass1!" };
      await register(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Please enter a valid email address." });
    });

    it("should return 400 if email domain is not allowed", async () => {
      req.body = { name: "Subash", email: "subash@unapproved.com", password: "SecurePass1!" };
      await register(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Only Gmail, Yahoo, and Outlook email addresses are allowed (e.g., @gmail.com, @yahoo.com, @outlook.com)."
      });
    });

    it("should return 400 if password is weak", async () => {
      req.body = { name: "Subash", email: "subash@gmail.com", password: "weak" };
      await register(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Password must be at least 8 characters long and include one uppercase letter, one lowercase letter, one number, and one special character."
      });
    });

    it("should return 400 if user already exists", async () => {
      req.body = { name: "Subash Singh", email: "subash@gmail.com", password: "SecurePass1!" };
      jest.spyOn(User, "findOne").mockResolvedValue({ email: "subash@gmail.com" });

      await register(req, res);

      expect(User.findOne).toHaveBeenCalledWith({ email: "subash@gmail.com" });
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: "Email is already registered. Please login or use a different email."
      });
    });

    it("should register user successfully and assign admin role if no other users exist", async () => {
      req.body = { name: "Subash Singh", email: "subash@gmail.com", password: "SecurePass1!" };
      jest.spyOn(User, "findOne").mockResolvedValue(null);
      jest.spyOn(User, "find").mockResolvedValue([]);
      jest.spyOn(bcrypt, "hash").mockResolvedValue("hashedPassword");
      jest.spyOn(User, "create").mockResolvedValue({
        _id: "mockUserId",
        name: "Subash Singh",
        email: "subash@gmail.com",
        role: "admin"
      });

      await register(req, res);

      expect(User.findOne).toHaveBeenCalledWith({ email: "subash@gmail.com" });
      expect(bcrypt.hash).toHaveBeenCalledWith("SecurePass1!", 10);
      expect(User.create).toHaveBeenCalledWith({
        name: "Subash Singh",
        email: "subash@gmail.com",
        password: "hashedPassword",
        role: "admin"
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "User registered successfully.",
        userId: "mockUserId"
      });
    });
  });

  describe("Login User", () => {
    it("should return 400 if fields are missing", async () => {
      req.body = { email: "" };
      await login(req, res);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Email and password are required" });
    });

    it("should return 404 if user not found", async () => {
      req.body = { email: "subash@gmail.com", password: "SecurePass1!" };
      jest.spyOn(User, "findOne").mockResolvedValue(null);

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: "User not found" });
    });

    it("should return 400 if password does not match", async () => {
      req.body = { email: "subash@gmail.com", password: "WrongPassword!" };
      jest.spyOn(User, "findOne").mockResolvedValue({ email: "subash@gmail.com", password: "hashedPassword" });
      jest.spyOn(bcrypt, "compare").mockResolvedValue(false);

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ message: "Invalid credentials" });
    });

    it("should login successfully and return JWT token", async () => {
      req.body = { email: "subash@gmail.com", password: "SecurePass1!" };
      const mockUser = {
        _id: "mockId",
        name: "Subash",
        email: "subash@gmail.com",
        password: "hashedPassword",
        role: "user"
      };
      jest.spyOn(User, "findOne").mockResolvedValue(mockUser);
      jest.spyOn(bcrypt, "compare").mockResolvedValue(true);
      jest.spyOn(jwt, "sign").mockReturnValue("mockToken");

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: "Login successful",
        token: "mockToken",
        user: {
          _id: "mockId",
          name: "Subash",
          email: "subash@gmail.com",
          role: "user"
        }
      });
    });
  });

  describe("Logout User", () => {
    it("should return 200 logout message", async () => {
      await logout(req, res);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({ message: "Logged out successfully" });
    });
  });
});
