import apiClient, { API_BASE_URL } from './api';

// Submit Hotel Application
export const submitApplication = async (formData) => {
  try {
    const form = new FormData();
    
    // Append form fields (name and email are fetched from auth user on backend)
    form.append('phone', formData.phone);
    form.append('experience_years', formData.experience_years);
    form.append('hotel_name', formData.hotel_name);
    form.append('hotel_type', formData.hotel_type);
    form.append('hotel_location', formData.hotel_location);
    form.append('number_of_rooms', formData.number_of_rooms);
    form.append('description', formData.description);
    form.append('business_license', formData.business_license);
    form.append('tax_id', formData.tax_id);
    
    // Append image file
    if (formData.hotel_image) {
      form.append('hotel_image', formData.hotel_image);
    }
    
    // Get token from localStorage
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_BASE_URL}/hotel-applications`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: form,
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to submit application');
    }
    
    return data;
  } catch (error) {
    throw error;
  }
};

// Get All Applications (Admin)
export const getAllApplications = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);
    if (filters.page) params.append('page', filters.page);
    if (filters.limit) params.append('limit', filters.limit);
    
    const queryString = params.toString();
    const url = `/hotel-applications/admin/applications${queryString ? `?${queryString}` : ''}`;
    
    return await apiClient.get(url);
  } catch (error) {
    throw error;
  }
};

// Get Single Application (Admin)
export const getApplicationById = async (id) => {
  try {
    return await apiClient.get(`/hotel-applications/admin/applications/${id}`);
  } catch (error) {
    throw error;
  }
};

// Approve Application (Admin)
export const approveApplication = async (id, admin_notes = '') => {
  try {
    console.log("ownerid", id);
    return await apiClient.put(`/hotel-applications/admin/applications/${id}/approve`, {
      admin_notes,
    });
  } catch (error) {
    throw error;
  }
};

// Decline Application (Admin)
export const declineApplication = async (id, decline_reason) => {
  try {
    if (!decline_reason) {
      throw new Error('Decline reason is required');
    }
    
    return await apiClient.put(`/hotel-applications/admin/applications/${id}/decline`, {
      decline_reason,
    });
  } catch (error) {
    throw error;
  }
};

// Get Application Statistics (Admin)
export const getApplicationStats = async () => {
  try {
    return await apiClient.get('/hotel-applications/admin/applications/statistics');
  } catch (error) {
    throw error;
  }
};
