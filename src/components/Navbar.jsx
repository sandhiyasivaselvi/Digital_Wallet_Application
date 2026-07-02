import React, { useState } from 'react';
import { useAuth } from '../services/AuthContext';
import { Bell, LogOut, User as UserIcon, Check, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, wallet, notifications, logout, markNotificationRead } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Left Side: Branding */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
            PaySphere
          </span>
        </Link>

        {/* Right Side: Auth / Actions */}
        {user ? (
          <div className="flex items-center gap-6">
            
            {/* Quick Wallet Summary */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-sm">
              <span className="text-slate-400 font-medium">Wallet Balance:</span>
              <span className="text-brand-400 font-bold">
                ₹{wallet ? wallet.walletBalance.toLocaleString('en-IN') : '0.00'}
              </span>
            </div>

            {/* Notifications Dropdown Controller */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-lg hover:bg-slate-900 text-slate-400 hover:text-slate-100 transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4.5 h-4.5 bg-rose-500 text-[10px] text-white font-bold rounded-full flex items-center justify-center animate-pulse px-0.5">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Overlay Menu */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 max-h-96 overflow-y-auto rounded-xl border border-slate-800 bg-slate-900/95 backdrop-blur-xl shadow-2xl z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                  <div className="p-3 border-b border-slate-800 flex justify-between items-center bg-slate-950/50">
                    <h3 className="font-semibold text-sm text-slate-200">Recent Alerts</h3>
                    {unreadCount > 0 && (
                      <span className="text-xs text-brand-400 font-medium px-2 py-0.5 rounded-full bg-brand-500/10">
                        {unreadCount} New
                      </span>
                    )}
                  </div>
                  <div className="divide-y divide-slate-800/60 max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-500 text-xs">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3 text-xs flex gap-3 items-start transition-colors ${
                            n.isRead ? 'opacity-60 bg-transparent' : 'bg-brand-500/5'
                          }`}
                        >
                          <div className="flex-1">
                            <p className="text-slate-200 leading-normal font-normal">{n.message}</p>
                            <span className="text-[10px] text-slate-500 mt-1 block">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          {!n.isRead && (
                            <button
                              onClick={() => markNotificationRead(n.id)}
                              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-brand-400 hover:text-brand-300 transition-colors"
                              title="Mark as read"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown & Logout */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-slate-850 border border-slate-700 flex items-center justify-center text-brand-400 font-bold text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline text-sm font-semibold text-slate-350">{user.name}</span>
              </div>
              <button
                onClick={logout}
                className="p-2 rounded-lg hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>

          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-slate-100 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 text-sm font-medium bg-brand-600 hover:bg-brand-500 text-white rounded-xl shadow-lg shadow-brand-500/10 hover:shadow-brand-500/25 transition-all"
            >
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
