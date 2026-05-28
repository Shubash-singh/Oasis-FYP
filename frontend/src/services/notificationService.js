import axios from "axios";

const API_URL = "http://localhost:5000/api/notifications";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const getNotifications = async () => {
  try {
    const response = await axios.get(API_URL, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const markAsRead = async (id) => {
  try {
    const response = await axios.put(`${API_URL}/${id}/read`, {}, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const markAllRead = async () => {
  try {
    const response = await axios.put(`${API_URL}/read-all`, {}, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export const deleteNotification = async (id) => {
  try {
    const response = await axios.delete(`${API_URL}/${id}`, getAuthHeaders());
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};
