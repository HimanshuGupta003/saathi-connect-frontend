import { io } from 'socket.io-client';

// Get the base URL (e.g., http://localhost:5000) from the environment variable
const URL = import.meta.env.VITE_API_URL.replace('/api', '');

// Create the socket instance
const socket = io(URL, {
  // We are not forcing a transport, letting Socket.IO choose the best one.
  autoConnect: false // We will connect manually from our layouts
});

export default socket;

