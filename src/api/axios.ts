// src/api/axios.ts
import axios from 'axios';

const API_ROOT = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const api = axios.create({
  baseURL: `${API_ROOT}/api`, // backend endpoints are expected under /api
  withCredentials: false,     // set to true only if you use cookies & CORS accordingly
});

export default api;
