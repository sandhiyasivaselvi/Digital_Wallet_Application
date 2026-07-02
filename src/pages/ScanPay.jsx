import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import api from '../services/api';
import { QrCode, Camera, ArrowLeft, Loader, CheckCircle } from 'lucide-react';

const ScanPay = () => {
  const { user, wallet, fetchWallet, triggerToast } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('scan'); // 'scan' or 'receive'
  const [scannedRecipient, setScannedRecipient] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Seeded mock QR profiles for scanning simulation
  const mockQRs = [
    { name: 'Jane Smith', walletId: 'W-JANE-888', description: 'Personal Account' },
    { name: 'Quick Pay Merchant', walletId: 'W-MERCHANT-999', description: 'Retail Merchant' }
  ];

  const handleSelectMockQR = (profile) => {
    setError('');
    setScannedRecipient(profile.walletId);
    setRecipientName(profile.name);
    triggerToast(`Scanned QR code: ${profile.name}`);
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const transAmt = Number(amount);
    if (!scannedRecipient) {
      setError('Please select/scan a valid merchant or user QR code.');
      return;
    }
    if (isNaN(transAmt) || transAmt <= 0) {
      setError('Enter a valid amount greater than zero.');
      return;
    }
    if (wallet && wallet.walletBalance < transAmt) {
      setError('Insufficient wallet balance.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/wallet/send-money', {
        recipientIdentifier: scannedRecipient,
        amount: transAmt
      });

      if (res.data.success) {
        triggerToast(`Paid ₹${transAmt.toLocaleString('en-IN')} to ${recipientName || scannedRecipient} successfully!`);
        fetchWallet();
        navigate('/dashboard');
      } else {
        setError(res.data.message || 'Payment failed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-100px)] flex items-center justify-center px-4 py-8">
      {/* Radial glow background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] ambient-glow rounded-full -z-10" />

      <div className="w-full max-w-md p-6 rounded-2xl glass-panel shadow-2xl border border-slate-800 flex flex-col">
        
        {/* Back navigation */}
        <button 
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors mb-6 self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </button>

        {/* Tab Controllers */}
        <div className="grid grid-cols-2 gap-2 mb-6 p-1 bg-slate-950 rounded-xl border border-slate-900">
          <button
            onClick={() => setActiveTab('scan')}
            className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'scan' 
                ? 'bg-brand-600 text-white shadow-lg' 
                : 'text-slate-450 hover:text-slate-200'
            }`}
          >
            <Camera className="w-4 h-4" /> Scan Code
          </button>
          <button
            onClick={() => setActiveTab('receive')}
            className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'receive' 
                ? 'bg-brand-600 text-white shadow-lg' 
                : 'text-slate-455 hover:text-slate-200'
            }`}
          >
            <QrCode className="w-4 h-4" /> My QR Code
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-400 text-xs">
            {error}
          </div>
        )}

        {activeTab === 'scan' ? (
          /* SCAN QR VIEWPORT PANEL */
          <div className="space-y-6">
            
            {/* Viewport Simulation Box */}
            <div className="w-full aspect-video rounded-xl bg-slate-950 border border-slate-850 relative flex items-center justify-center overflow-hidden">
              {/* Scan box borders */}
              <div className="absolute w-40 h-28 border-2 border-brand-500 rounded flex items-center justify-center pointer-events-none">
                <div className="absolute inset-0 bg-brand-500/5 animate-pulse" />
              </div>
              <Camera className="w-10 h-10 text-slate-805 animate-pulse" />
              <span className="absolute bottom-3 text-[10px] text-slate-500 font-medium tracking-wide">
                Simulating camera alignment viewport...
              </span>
            </div>

            {/* Simulated QR upload dropdown selector */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-450 uppercase block">Simulate Scan (Pick Merchant)</label>
              <div className="grid grid-cols-2 gap-2">
                {mockQRs.map((prof) => (
                  <button
                    key={prof.walletId}
                    onClick={() => handleSelectMockQR(prof)}
                    className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[75px] ${
                      scannedRecipient === prof.walletId
                        ? 'bg-brand-500/10 border-brand-500/30'
                        : 'bg-slate-900 border-slate-850 hover:border-slate-805'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-200 block">{prof.name}</span>
                    <span className="text-[9px] text-slate-400 block">{prof.description}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Payment checkout form details */}
            {scannedRecipient && (
              <form onSubmit={handlePaymentSubmit} className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
                <div className="p-3 bg-slate-900/60 border border-slate-850 rounded-xl">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Recipient Name</span>
                    <span className="text-white font-semibold">{recipientName}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs mt-1.5">
                    <span className="text-slate-400">Recipient Wallet ID</span>
                    <span className="text-slate-300 font-mono text-[10px]">{scannedRecipient}</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-405 block">Payment Amount (INR)</label>
                  <div className="relative">
                    <span className="absolute left-4 top-3 text-sm text-slate-450 font-semibold">₹</span>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full pl-8 pr-4 py-2.5 bg-slate-900 border border-slate-800 focus:border-brand-500 rounded-xl text-sm text-white outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-500 disabled:bg-brand-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-brand-500/10 transition-all mt-4"
                >
                  {submitting ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" /> Settle Transaction...
                    </>
                  ) : (
                    <>
                      Confirm & Settle <CheckCircle className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

          </div>
        ) : (
          /* RECEIVE QR CODE GENERATOR PANEL */
          <div className="flex flex-col items-center justify-center py-6 text-center space-y-6">
            
            {/* Real QR API call inside image tag */}
            {wallet ? (
              <div className="p-4 rounded-2xl bg-white border-4 border-brand-500 shadow-xl relative group">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${wallet.walletId}`}
                  alt="My PaySphere QR Code"
                  className="w-[220px] h-[220px] object-contain"
                />
              </div>
            ) : (
              <div className="w-[220px] h-[220px] bg-slate-950 rounded-xl border flex items-center justify-center">
                <Loader className="w-6 h-6 text-brand-500 animate-spin" />
              </div>
            )}

            <div>
              <h3 className="font-bold text-slate-100 text-base">{user?.name}</h3>
              <p className="text-[10px] font-mono text-slate-400 mt-1 select-all">{wallet?.walletId}</p>
            </div>

            <div className="w-full p-4 rounded-xl bg-slate-900/60 border border-slate-850 text-[10px] text-slate-450 leading-relaxed">
              Show this QR code to any PaySphere user to receive funds instantly. The sender can scan your screen to pay you.
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default ScanPay;
