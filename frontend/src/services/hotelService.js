import apiClient, { API_BASE_URL } from './api';

// Get Owner's Hotels
export const getOwnerHotels = async () => {
  try {
    return await apiClient.get('/hotels/owner/hotels');
  } catch (error) {
    throw error;
  }
};

// Get Single Hotel
export const getHotelById = async (id) => {
  try {
    return await apiClient.get(`/hotels/owner/hotels/${id}`);
  } catch (error) {
    throw error;
  }
};

// Create Hotel
export const createHotel = async (formData) => {
  try {
    const form = new FormData();
    
    // Append all form fields
    form.append('hotel_name', formData.hotel_name);
    form.append('hotel_type', formData.hotel_type);
    form.append('location', formData.location);
    form.append('description', formData.description);
    form.append('total_rooms', formData.total_rooms);
    form.append('contact_email', formData.contact_email);
    form.append('contact_phone', formData.contact_phone);
    
    // Optional fields
    if (formData.amenities) {
      form.append('amenities', JSON.stringify(formData.amenities));
    }
    if (formData.facilities) {
      form.append('facilities', JSON.stringify(formData.facilities));
    }
    if (formData.address) {
      form.append('address', JSON.stringify(formData.address));
    }
    if (formData.check_in_time) {
      form.append('check_in_time', formData.check_in_time);
    }
    if (formData.check_out_time) {
      form.append('check_out_time', formData.check_out_time);
    }
    if (formData.cancellation_policy) {
      form.append('cancellation_policy', formData.cancellation_policy);
    }
    if (formData.house_rules) {
      form.append('house_rules', JSON.stringify(formData.house_rules));
    }
    
    // Append image file
    if (formData.hotel_image) {
      form.append('hotel_image', formData.hotel_image);
    }
    
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/hotels/owner/hotels`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: form,
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to create hotel');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
};

// Update Hotel
export const updateHotel = async (id, formData) => {
  try {
    const form = new FormData();
    
    // Append fields that are being updated
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== undefined && formData[key] !== null) {
        if (key === 'hotel_image' && formData[key] instanceof File) {
          form.append(key, formData[key]);
        } else if (typeof formData[key] === 'object' && !Array.isArray(formData[key])) {
          form.append(key, JSON.stringify(formData[key]));
        } else if (Array.isArray(formData[key])) {
          form.append(key, JSON.stringify(formData[key]));
        } else {
          form.append(key, formData[key]);
        }
      }
    });
    
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_BASE_URL}/hotels/owner/hotels/${id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: form,
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update hotel');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
};

// Delete Hotel
export const deleteHotel = async (id) => {
  try {
    return await apiClient.delete(`/hotels/owner/hotels/${id}`);
  } catch (error) {
    throw error;
  }
};

// Get All Hotels (Public)
export const getAllHotels = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.hotel_type) params.append('hotel_type', filters.hotel_type);
    if (filters.location) params.append('location', filters.location);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    
    const queryString = params.toString();
    const url = `/hotels${queryString ? `?${queryString}` : ''}`;
    
    const response = await fetch(`${API_BASE_URL}${url}`);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch hotels');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
};
