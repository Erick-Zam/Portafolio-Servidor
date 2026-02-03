import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Replace with your local IP if testing on device, or http://localhost:3000 for emulator
const API_URL = 'http://192.168.100.9:3000';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor para añadir el token automáticamente
api.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('auth_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;
