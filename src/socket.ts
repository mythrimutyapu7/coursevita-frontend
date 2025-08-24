// src/socket.ts
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export const initSocket = (token?: string, userId?: string, role?: 'user' | 'admin') => {
  if (socket) return socket;
  const API_ROOT = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  socket = io(API_ROOT, {
    auth: { token, userId, role },      // <— pass user identity so server can room-join
    transports: ['websocket'],
    autoConnect: true,
  });
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
