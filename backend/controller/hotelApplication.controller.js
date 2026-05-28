import HotelApplication from "../models/hotelApplication.model.js";
import Hotel from "../models/hotel.model.js";
import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import { sendNotification } from "../socket/socket.js";

// Submit Hotel Application
export const submitApplication = async (req, res) => {
  try {
    // Get authenticated user info
    const userId = req.user.id;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: "User not found" 
      });
    }

    const {
      phone,
      experience_years,
      hotel_name,
      hotel_type,
      hotel_location,
      number_of_rooms,
      description,
      business_license,
      tax_id,
    } = req.body;

    // Validate required fields (name and email come from authenticated user)
    if (!phone || !experience_years || !hotel_name || 
        !hotel_type || !hotel_location || !number_of_rooms || !description || 
        !business_license || !tax_id) {
      return res.status(400).json({ 
        success: false,
        message: "All fields are required" 
      });
    }

    // Check if image was uploaded
    if (!req.file) {
      return res.status(400).json({ 
        success: false,
        message: "Hotel image is required" 
      });
    }

    // Check if this user already has an application
    const existingApplication = await HotelApplication.findOne({ email: user.email });
    if (existingApplication) {
      return res.status(409).json({ 
        success: false,
        message: "You have already submitted an application" 
      });
    }

    // Create new application using authenticated user's info
    const application = await HotelApplication.create({
      full_name: user.name,
      email: user.email,
      phone,
      experience_years: Number(experience_years),
      hotel_name,
      hotel_type,
      hotel_location,
      number_of_rooms: Number(number_of_rooms),
      description,
      hotel_image: `/uploads/hotels/${req.file.filename}`,
      business_license,
      tax_id,
    });

    res.status(201).json({
      success: true,
      message: "Hotel application submitted successfully",
      data: {
        id: application._id,
        application_number: `APP-${new Date().getFullYear()}-${String(application._id).slice(-6).toUpperCase()}`,
        status: application.status,
        submitted_at: application.application_date,
        owner: {
          full_name: application.full_name,
          email: application.email,
        },
        hotel: {
          name: application.hotel_name,
          location: application.hotel_location,
        },
      },
    });
  } catch (error) {
    console.error("Submit application error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Get All Hotel Applications (Admin Only)
export const getAllApplications = async (req, res) => {
  try {
    const { 
      status = 'all', 
      search = '', 
      page = 1, 
      limit = 10,
      sort_by = 'application_date',
      sort_order = 'desc'
    } = req.query;

    // Build query
    let query = {};
    
    if (status !== 'all') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { full_name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { hotel_name: { $regex: search, $options: 'i' } },
        { hotel_location: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination
    const pageNum = Number(page);
    const limitNum = Number(limit);
    const skip = (pageNum - 1) * limitNum;

    // Sort order
    const sortOrder = sort_order === 'asc' ? 1 : -1;
    const sortObj = { [sort_by]: sortOrder };

    // Get applications
    const applications = await HotelApplication.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum)
      .populate('approved_by declined_by', 'name email');

    // Get total count
    const totalItems = await HotelApplication.countDocuments(query);

    // Get statistics
    const statistics = {
      total: await HotelApplication.countDocuments(),
      pending: await HotelApplication.countDocuments({ status: 'pending' }),
      approved: await HotelApplication.countDocuments({ status: 'approved' }),
      declined: await HotelApplication.countDocuments({ status: 'declined' })
    };

    res.status(200).json({
      success: true,
      data: {
        applications,
        pagination: {
          current_page: pageNum,
          total_pages: Math.ceil(totalItems / limitNum),
          total_items: totalItems,
          items_per_page: limitNum
        },
        statistics
      }
    });
  } catch (error) {
    console.error("Get applications error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Get Single Application (Admin Only)
export const getApplicationById = async (req, res) => {
  try {
    const { id } = req.params;

    const application = await HotelApplication.findById(id)
      .populate('approved_by declined_by', 'name email');

    if (!application) {
      return res.status(404).json({ 
        success: false,
        message: "Application not found" 
      });
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    console.error("Get application error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Approve Application (Admin Only)
export const approveApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { admin_notes } = req.body;
    const adminId = req.user.id; // From auth middleware

     console.log(id);
    const application = await HotelApplication.findById(id);

    if (!application) {
      return res.status(404).json({ 
        success: false,
        message: "Application not found" 
      });
    }

    if (application.status !== 'pending') {
      return res.status(400).json({ 
        success: false,
        message: `Application is already ${application.status}` 
      });
    }

    // Check if user with email exists, if not create one
    let user = await User.findOne({ email: application.email });
    
    if (!user) {
      // Create user account for hotel owner
      const bcrypt = await import('bcryptjs');
      const tempPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.default.hash(tempPassword, 10);
      
      user = await User.create({
        name: application.full_name,
        email: application.email,
        password: hashedPassword,
        role: 'owner',
        isVerified: true
      });
      
      // TODO: Send email with login credentials
      console.log(`Temporary password for ${user.email}: ${tempPassword}`);
    } else {
      // User exists, update their role to 'owner' if it's not already
      if (user.role !== 'owner') {
        user.role = 'owner';
        await user.save();
        console.log(`Updated user ${user.email} role to 'owner'`);
      }
    }

    // Create Hotel record
    const hotel = await Hotel.create({
      owner_id: user._id,
      application_id: application._id,
      hotel_name: application.hotel_name,
      hotel_type: application.hotel_type,
      location: application.hotel_location,
      description: application.description,
      total_rooms: application.number_of_rooms,
      available_rooms: application.number_of_rooms,
      primary_image: application.hotel_image,
      images: [application.hotel_image],
      contact_email: application.email,
      contact_phone: application.phone,
      business_license: application.business_license,
      tax_id: application.tax_id,
      status: 'active'
    });

    // Update application status
    application.status = 'approved';
    application.approved_date = new Date();
    application.approved_by = adminId;
    application.admin_notes = admin_notes || null;
    application.created_hotel_id = hotel._id;
    await application.save();

    // Notify Applicant about approval
    try {
        const notificationData = {
          recipient: user._id,
          type: "application",
          title: "Application Approved!",
          message: `Great news! Your application for "${application.hotel_name}" has been approved. You can now manage your hotel.`,
          data: { applicationId: application._id, hotelId: hotel._id }
        };
        const notification = new Notification(notificationData);
        await notification.save();
        sendNotification(user._id, notification);
    } catch (err) {
        console.error("Error sending notification to applicant:", err);
    }

    res.status(200).json({
      success: true,
      message: "Hotel application approved successfully",
      data: {
        id: application._id,
        status: application.status,
        approved_date: application.approved_date,
        approved_by: adminId,
        hotel_id: hotel._id
      }
    });
  } catch (error) {
    console.error("Approve application error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Decline Application (Admin Only)
export const declineApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const { decline_reason } = req.body;
    const adminId = req.user.id; // From auth middleware

    if (!decline_reason) {
      return res.status(400).json({ 
        success: false,
        message: "Decline reason is required" 
      });
    }

    const application = await HotelApplication.findById(id);

    if (!application) {
      return res.status(404).json({ 
        success: false,
        message: "Application not found" 
      });
    }

    if (application.status !== 'pending') {
      return res.status(400).json({ 
        success: false,
        message: `Application is already ${application.status}` 
      });
    }

    // Update application status
    application.status = 'declined';
    application.declined_date = new Date();
    application.declined_by = adminId;
    application.decline_reason = decline_reason;
    await application.save();

    // Notify Applicant about decline
    try {
        // Find user by email from application
        const user = await User.findOne({ email: application.email });
        if (user) {
            const notificationData = {
              recipient: user._id,
              type: "application",
              title: "Application Status Update",
              message: `Your application for "${application.hotel_name}" was declined. Reason: ${decline_reason}`,
              data: { applicationId: application._id }
            };
            const notification = new Notification(notificationData);
            await notification.save();
            sendNotification(user._id, notification);
        }
    } catch (err) {
        console.error("Error sending notification to applicant:", err);
    }

    // TODO: Send decline notification email

    res.status(200).json({
      success: true,
      message: "Hotel application declined",
      data: {
        id: application._id,
        status: application.status,
        declined_date: application.declined_date,
        decline_reason: application.decline_reason,
        declined_by: adminId
      }
    });
  } catch (error) {
    console.error("Decline application error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

// Get Application Statistics (Admin Only)
export const getApplicationStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));

    const statistics = {
      total_applications: await HotelApplication.countDocuments(),
      pending_applications: await HotelApplication.countDocuments({ status: 'pending' }),
      approved_applications: await HotelApplication.countDocuments({ status: 'approved' }),
      declined_applications: await HotelApplication.countDocuments({ status: 'declined' }),
      applications_this_month: await HotelApplication.countDocuments({ 
        application_date: { $gte: startOfMonth } 
      }),
      applications_this_week: await HotelApplication.countDocuments({ 
        application_date: { $gte: startOfWeek } 
      }),
    };

    // Get count by hotel type
    const byType = await HotelApplication.aggregate([
      {
        $group: {
          _id: '$hotel_type',
          count: { $sum: 1 }
        }
      }
    ]);

    statistics.by_hotel_type = {};
    byType.forEach(item => {
      statistics.by_hotel_type[item._id] = item.count;
    });

    res.status(200).json({
      success: true,
      data: statistics
    });
  } catch (error) {
    console.error("Get stats error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};
