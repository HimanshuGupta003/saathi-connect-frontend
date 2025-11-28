import api from '../api'; // We will create this file next

export const loginAdmin = async (email, password) => {
    try {
        const response = await api.post('/auth/login', { email, password });
        return response.data; // Returns { accessToken, user } from your backend
    } catch (error) {
        // Axios wraps the error from the backend in an `error.response` object
        throw error.response;
    }
};

export const refreshAccessToken = async () => {
    try {
        // This endpoint uses a secure cookie, so no body is needed
        const response = await api.post('/auth/refresh-token');
        return response.data; // Returns { accessToken }
    } catch (error) {
        throw error.response;
    }
};