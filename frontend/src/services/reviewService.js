import api from "./api";

const reviewService = {
  createReview: async (reviewData) => {
    const response = await api.post("/reviews/add", reviewData);
    return response.data;
  },

  getHotelReviews: async (hotelId) => {
    const response = await api.get(`/reviews/${hotelId}`);
    return response.data;
  },
};

export default reviewService;
