import apiClient, { API_BASE_URL } from './api';

// Get Owner's Rooms
export const getOwnerRooms = async () => {
  try {
    return await apiClient.get('/rooms/owner/rooms');
  } catch (error) {
    throw error;
  }
};

// Get Single Room (Owner - includes inactive)
export const getOwnerRoomById = async (id) => {
  try {
    return await apiClient.get(`/rooms/owner/rooms/${id}`);
  } catch (error) {
    throw error;
  }
};

// Get Single Room (Public - active only)
export const getRoomById = async (id) => {
  try {
    const response = await fetch(`${API_BASE_URL}/rooms/${id}`);
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch room');
    }
    return data.data; // Controller returns { success: true, data: room }
  } catch (error) {
    throw error;
  }
};

// Create Room
export const createRoom = async (formData) => {
  try {
    const form = new FormData();
    
    // Append form fields
    form.append('room_number', formData.room_number);
    form.append('room_type', formData.room_type);
    form.append('price_per_night', formData.price_per_night);
    form.append('capacity', formData.capacity);
    
    if (formData.size) {
      form.append('size', formData.size);
    }
    if (formData.description) {
      form.append('description', formData.description);
    }
    if (formData.amenities) {
      form.append('amenities', formData.amenities);
    }
    form.append('is_available', formData.is_available);
    
    // Append image file
    if (formData.image && formData.image instanceof File) {
      form.append('room_image', formData.image);
    }
    
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/rooms/owner/rooms`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: form,
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to create room');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
};

// Update Room
export const updateRoom = async (id, formData) => {
  try {
    const form = new FormData();
    
    // Append fields that are being updated
    if (formData.room_number) form.append('room_number', formData.room_number);
    if (formData.room_type) form.append('room_type', formData.room_type);
    if (formData.price_per_night) form.append('price_per_night', formData.price_per_night);
    if (formData.capacity) form.append('capacity', formData.capacity);
    if (formData.size) form.append('size', formData.size);
    if (formData.description) form.append('description', formData.description);
    if (formData.amenities) form.append('amenities', formData.amenities);
    if (formData.is_available !== undefined) form.append('is_available', formData.is_available);
    
    // Append image file if it's a new upload
    if (formData.image && formData.image instanceof File) {
      form.append('room_image', formData.image);
    }
    
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/rooms/owner/rooms/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: form,
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update room');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
};

// Delete Room
export const deleteRoom = async (id) => {
  try {
    return await apiClient.delete(`/rooms/owner/rooms/${id}`);
  } catch (error) {
    throw error;
  }
};

// Get All Public Rooms (for users)
export const getPublicRooms = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.room_type) params.append('room_type', filters.room_type);
    if (filters.price_min) params.append('price_min', filters.price_min);
    if (filters.price_max) params.append('price_max', filters.price_max);
    if (filters.capacity) params.append('capacity', filters.capacity);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    
    const queryString = params.toString();
    const url = `/rooms${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(`${API_BASE_URL}${url}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch rooms');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
};

// Check availability for a room/hotel on selected dates (public)
export const checkRoomAvailability = async (roomId, checkIn, checkOut) => {
  try {
    const params = new URLSearchParams();
    if (checkIn) params.append("check_in", checkIn);
    if (checkOut) params.append("check_out", checkOut);

    const query = params.toString();
    const response = await fetch(
      `${API_BASE_URL}/rooms/${roomId}/availability${query ? `?${query}` : ""}`
    );
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to check availability");
    }

    return data.data;
  } catch (error) {
    throw error;
  }
};

// Get Rooms by Hotel ID
export const getHotelRooms = async (hotelId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/rooms/hotel/${hotelId}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch hotel rooms');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
};

// Get All Rooms (Admin)
export const getAllRooms = async () => {
  try {
    return await apiClient.get('/rooms/admin/all');
  } catch (error) {
    throw error;
  }
};
