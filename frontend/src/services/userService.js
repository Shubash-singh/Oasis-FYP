import apiClient, { API_BASE_URL } from './api';

const userService = {
  getProfile: async () => {
    try {
      const response = await apiClient.get("/users/profile");
      return response;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      throw error;
    }
  },

  updateProfile: async (profileData) => {
    try {
      const response = await apiClient.put("/users/profile", profileData);
      return response;
    } catch (error) {
      console.error("Error updating user profile:", error);
      throw error;
    }
  },

  uploadProfileImage: async (formData) => {
    try {
      const response = await apiClient.post("/users/profile/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response;
    } catch (error) {
      console.error("Error uploading profile image:", error);
      throw error;
    }
  }
};

export default userService;
