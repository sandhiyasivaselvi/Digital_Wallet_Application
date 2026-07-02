import React, { createContext, useContext, useState, useEffect } from 'react';
import api from './api';
import { socket } from './socket';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Helper to show visual toast feedback
  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Check login session on mount
  useEffect(() => {
    const checkSession = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
            socket.connect();
          } else {
            logout();
          }
        } catch (err) {
          logout();
        }
      }
      setLoading(false);
    };

    checkSession();
  }, []);

  // Fetch Wallet details
  const fetchWallet = async () => {
    try {
      const res = await api.get('/wallet');
      if (res.data.success) {
        setWallet(res.data.wallet);
      }
    } catch (err) {
      console.error('Failed to fetch wallet info', err);
    }
  };

  // Fetch user notifications
  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.notifications);
      }
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  // Load wallet & notifications once user logged in
  useEffect(() => {
    if (user) {
      fetchWallet();
      fetchNotifications();

      // Listen for real-time updates via WebSockets
      const handleWalletUpdate = (data) => {
        setWallet((prev) => (prev ? { ...prev, walletBalance: data.balance } : null));
      };

      const handleNewNotification = (data) => {
        fetchNotifications();
        triggerToast(data.message, 'info');
      };

      const walletEvent = `wallet-update-${user.id}`;
      const notifEvent = `new-notification-${user.id}`;

      socket.on(walletEvent, handleWalletUpdate);
      socket.on(notifEvent, handleNewNotification);

      return () => {
        socket.off(walletEvent, handleWalletUpdate);
        socket.off(notifEvent, handleNewNotification);
      };
    } else {
      setWallet(null);
      setNotifications([]);
    }
  }, [user]);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        socket.connect();
        triggerToast('Welcome back, ' + res.data.user.name + '!');
        return { success: true };
      }
      return { success: false, message: res.data.message || 'Login failed.' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Invalid credentials. Please try again.'
      };
    }
  };

  // Registration handler
  const register = async (name, email, phone, password) => {
    try {
      const res = await api.post('/auth/register', { name, email, phone, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setUser(res.data.user);
        socket.connect();
        triggerToast('Registration successful! Wallet initialized.');
        return { success: true };
      }
      return { success: false, message: res.data.message || 'Registration failed.' };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || 'Error occurred during registration.'
      };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    socket.disconnect();
    triggerToast('Logged out successfully.', 'info');
  };

  // Mark specific notification as read
  const markNotificationRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        wallet,
        notifications,
        loading,
        toast,
        triggerToast,
        login,
        register,
        logout,
        fetchWallet,
        fetchNotifications,
        markNotificationRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
