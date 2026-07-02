import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, Zap, QrCode, BarChart3, ArrowRight, Wallet, CheckCircle } from 'lucide-react';
import { useAuth } from '../services/AuthContext';

const Landing = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: Zap,
      title: 'Real-Time Transfers',
      desc: 'Send and receive money instantly using mobile numbers or unique wallet addresses.'
    },
    {
      icon: QrCode,
      title: 'QR Code Payments',
      desc: 'Seamlessly scan merchants QRs or present your own receiver QR code to get paid.'
    },
    {
      icon: Shield,
      title: 'Bank-Grade Security',
      desc: 'Stateless JWT tokens, hashed passwords, and dual-party ACID transaction protocols.'
    },
    {
      icon: BarChart3,
      title: 'Financial Analytics',
      desc: 'Track your spending habits with clean categories and monthly trend charts.'
    }
  ];

  return (
    <div className="relative min-h-[calc(100vh-65px)] overflow-hidden flex flex-col items-center">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] ambient-glow rounded-full -z-10" />

      <main className="max-w-6xl mx-auto px-6 py-16 md:py-24 text-center flex-1 flex flex-col justify-center items-center">
        
        {/* Banner Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/25 text-xs text-brand-400 font-semibold mb-8 animate-fade-in">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-ping" />
          MERN Full Stack Digital Payments
        </div>

        {/* Hero Headline */}
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-6 max-w-3xl leading-tight">
          The Secure, Instant Way to{' '}
          <span className="bg-gradient-to-r from-brand-400 via-brand-500 to-indigo-400 bg-clip-text text-transparent">
            Manage & Send Money
          </span>
        </h1>

        {/* Sub-headline */}
        <p className="text-base md:text-lg text-slate-400 max-w-xl mb-10 leading-relaxed">
          Store digital funds, settle utility bills, scan QRs, and trace cash flow trends inside our premium glassmorphic console.
        </p>

        {/* Call to Actions */}
        <div className="flex flex-wrap gap-4 justify-center items-center mb-16">
          {user ? (
            <Link
              to="/dashboard"
              className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-xl flex items-center gap-2 shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 hover:-translate-y-0.5 transition-all"
            >
              Go to Console <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="px-6 py-3 bg-brand-600 hover:bg-brand-500 text-white font-medium rounded-xl flex items-center gap-2 shadow-lg shadow-brand-500/20 hover:shadow-brand-500/40 hover:-translate-y-0.5 transition-all"
              >
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-350 border border-slate-800 font-medium rounded-xl hover:-translate-y-0.5 transition-all"
              >
                Sign In
              </Link>
            </>
          )}
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full text-left">
          {features.map((feat, i) => (
            <div
              key={i}
              className="p-6 rounded-2xl glass-card glass-card-hover flex flex-col justify-start"
            >
              <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-brand-400 mb-4 shadow-inner">
                <feat.icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-slate-200 text-base mb-2">{feat.title}</h3>
              <p className="text-slate-400 text-xs leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>

      </main>

      {/* Footer Section */}
      <footer className="w-full border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-650 mt-12">
        <p>© 2026 PaySphere Inc. Developed with MERN & Socket.io. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Landing;
