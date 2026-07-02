import React from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const Toast = ({ toast }) => {
  if (!toast) return null;

  const { message, type } = toast;

  const bgStyles = {
    success: 'border-emerald-500/30 bg-slate-900/90 text-emerald-400',
    error: 'border-rose-500/30 bg-slate-900/90 text-rose-400',
    info: 'border-brand-500/30 bg-slate-900/90 text-brand-400',
  };

  const Icon = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
  }[type || 'success'];

  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-xl shadow-2xl transition-all duration-300 animate-bounce ${bgStyles[type]}`}>
      <Icon className="w-5 h-5 flex-shrink-0" />
      <span className="text-sm font-medium text-slate-100">{message}</span>
    </div>
  );
};

export default Toast;
