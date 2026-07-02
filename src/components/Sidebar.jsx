import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Send,
  QrCode,
  Receipt,
  History,
  BarChart3,
  Wallet
} from 'lucide-react';
import { useAuth } from '../services/AuthContext';

const Sidebar = () => {
  const { wallet } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Send Money', path: '/send-money', icon: Send },
    { name: 'Scan & Pay', path: '/scan-pay', icon: QrCode },
    { name: 'Pay Bills', path: '/pay-bills', icon: Receipt },
    { name: 'History', path: '/transactions', icon: History },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 }
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-900 bg-slate-950/40 p-4 shrink-0 min-h-[calc(100vh-65px)]">
        {/* Short Wallet Information Card */}
        {wallet && (
          <div className="mb-6 p-4 rounded-xl bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-800 flex flex-col gap-1">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Wallet Address</span>
            <span className="text-xs font-mono font-medium text-slate-350 select-all">{wallet.walletId}</span>
          </div>
        )}

        <nav className="flex-1 space-y-1">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 border border-transparent'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile Footer Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-900/90 backdrop-blur-xl border-t border-slate-800 flex items-center justify-around py-2 px-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-[10px] font-medium transition-all ${
                isActive ? 'text-brand-400 bg-brand-500/5' : 'text-slate-500 hover:text-slate-350'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            <span>{item.name.replace('Money', '').replace('Dashboard', 'Console')}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
};

export default Sidebar;
