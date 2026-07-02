import { io } from 'socket.io-client';

// Connect to the current window host origin (port 5000 in production or dev proxied)
export const socket = io(window.location.origin, {
  autoConnect: false
});
