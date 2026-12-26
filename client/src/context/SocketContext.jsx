import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import api from '../api/axios';

const rawSocketUrl = import.meta.env.VITE_SOCKET_URL || '';
const isLocalHostPage =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

// Use same-origin Vite WebSocket proxy when previewing from a phone on the same Wi-Fi
const SOCKET_URL =
  import.meta.env.DEV && (!rawSocketUrl || (!isLocalHostPage && rawSocketUrl.includes('localhost')))
    ? undefined
    : rawSocketUrl || 'http://localhost:5000';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { token, user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnread = useCallback(async () => {
    if (!token) {
      setUnreadCount(0);
      return;
    }
    try {
      const { data } = await api.get('/messages/conversations');
      setUnreadCount(data.totalUnread || 0);
    } catch {
      // Ignore if unauthenticated or unauthorized
    }
  }, [token]);

  useEffect(() => {
    if (!token || !user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      setOnlineUsers([]);
      setUnreadCount(0);
      return;
    }

    const s = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    s.on('online_users', (users) => setOnlineUsers(users || []));
    s.on('new_message', ({ message }) => {
      const senderId = message?.sender?._id || message?.sender;
      if (senderId && senderId !== user._id) {
        refreshUnread();
      }
    });

    setSocket(s);
    refreshUnread();

    return () => {
      s.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user?._id]);

  return (
    <SocketContext.Provider
      value={{ socket, onlineUsers, unreadCount, setUnreadCount, refreshUnread }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used inside SocketProvider');
  return ctx;
};
