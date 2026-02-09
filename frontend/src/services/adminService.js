import apiClient from './api';

const adminService = {
  /**
   * Get platform-wide statistics for the Admin Dashboard
   */
  getPlatformStats: async () => {
    try {
      const response = await apiClient.get("/admin/stats");
      return response;
    } catch (error) {
      console.error("Error fetching platform statistics:", error);
      throw error;
    }
  }
};

export default adminService;
