import axios from 'axios';
import { message } from 'antd';

const client = axios.create({
    baseURL: '/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response interceptor for error handling
client.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const msg = error.response?.data?.detail || error.message || 'Network Error';
        message.error(msg);
        return Promise.reject(error);
    }
);

export default client;
