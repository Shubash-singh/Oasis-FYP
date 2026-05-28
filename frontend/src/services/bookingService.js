import axios from "axios";

const API_URL = "http://localhost:5000/api/bookings";

// Create a new booking
const createBooking = async (bookingData) => {
  const token = localStorage.getItem("token");
  const response = await axios.post(API_URL, bookingData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Get bookings for the authenticated user
const getMyBookings = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/my-bookings`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Get bookings for the owner (all bookings for their rooms)
const getOwnerBookings = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/owner/all`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Get a single booking by ID
const getBookingById = async (id) => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Update booking status
const updateBookingStatus = async (id, status) => {
  const token = localStorage.getItem("token");
  const response = await axios.put(
    `${API_URL}/${id}/status`,
    { status },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  return response.data;
};

// Cancel a booking
const cancelBooking = async (id) => {
  const token = localStorage.getItem("token");
  const response = await axios.delete(`${API_URL}/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Get all bookings (Admin)
const getAllBookings = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/admin/all`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Get unique guests for the owner
const getOwnerGuests = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/owner/guests`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

// Get all unique guests (Admin)
const getAdminGuests = async () => {
  const token = localStorage.getItem("token");
  const response = await axios.get(`${API_URL}/admin/guests`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

const initiatePayment = async (paymentData) => {
  const token = localStorage.getItem("token");
  const response = await axios.post("http://localhost:5000/api/payments/initiate", paymentData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

const verifyPayment = async (pidx) => {
  const token = localStorage.getItem("token");
  const response = await axios.post("http://localhost:5000/api/payments/verify", { pidx }, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
};

const bookingService = {
  createBooking,
  getMyBookings,
  getOwnerBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
  getAllBookings,
  getOwnerGuests,
  getAdminGuests,
  initiatePayment,
  verifyPayment,
};


export default bookingService;
