import axios from 'axios';
import { useAuthStore } from '../store/authStore';
import { refreshAccessToken } from '../services/authService';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, 
});

// Request Interceptor (adds the token to every request)
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- ADD THIS NEW RESPONSE INTERCEPTOR ---
// Response Interceptor (handles token expiration and refresh)
api.interceptors.response.use(
  (response) => response, // Simply return the response if it's successful
  async (error) => {
    const originalRequest = error.config;
    const { logout, setToken } = useAuthStore.getState();

    // If the error is 401 and it's not a retry request
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Mark it as a retry
      
      try {
        const { accessToken } = await refreshAccessToken();
        setToken(accessToken); // Update the token in our store
        
        // Update the header of the original request with the new token
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        
        return api(originalRequest); // Retry the original request
      } catch (refreshError) {
        // If the refresh token is also invalid, logout the user
        logout();
        window.location.href = '/login'; // Force a redirect to the login page
        return Promise.reject(refreshError);
      }
    }
    
    // For any other errors, just reject the promise
    return Promise.reject(error);
  }
);

export default api;