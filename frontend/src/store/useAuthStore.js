import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import { API_URL } from '../config';

const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,

            login: async (email, password) => {
                try {
                    const response = await axios.post(`${API_URL}/api/users/login/`, {
                        email,
                        password,
                    });

                    const { access, refresh } = response.data;

                    // Decode token to get user info if needed, or fetch profile
                    // For now, we'll fetch profile separately
                    set({
                        token: access,
                        refreshToken: refresh,
                        isAuthenticated: true
                    });

                    // Fetch user profile
                    const profileRes = await axios.get(`${API_URL}/api/users/profile/`, {
                        headers: { Authorization: `Bearer ${access}` }
                    });
                    set({ user: profileRes.data });

                    return true;
                } catch (error) {
                    console.error('Login failed:', error);
                    throw error;
                }
            },

            register: async (userData) => {
                try {
                    await axios.post(`${API_URL}/api/users/register/`, userData);
                    // Auto login after register? Or require manual login
                    return true; // Success
                } catch (error) {
                    console.error('Registration failed:', error);
                    throw error;
                }
            },

            logout: () => {
                set({ user: null, token: null, refreshToken: null, isAuthenticated: false });
            },

            checkAuth: () => {
                // Verify token validity logic could go here
            }
        }),
        {
            name: 'auth-storage',
        }
    )
);

// Axios interceptor for token
axios.interceptors.request.use(
    (config) => {
        const { token, isAuthenticated } = useAuthStore.getState();
        // Only add token if user is authenticated and token exists
        if (isAuthenticated && token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle 401 errors
axios.interceptors.response.use(
    (response) => response,
    (error) => {
        // If we get 401 and user is authenticated, logout
        if (error.response?.status === 401 && useAuthStore.getState().isAuthenticated) {
            console.log('Token expired or invalid, logging out...');
            useAuthStore.getState().logout();
        }
        return Promise.reject(error);
    }
);

export default useAuthStore;
