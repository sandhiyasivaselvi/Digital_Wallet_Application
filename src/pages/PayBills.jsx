import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import api from '../services/api';
import { 
  ArrowLeft, 
  Zap, 
  Droplet, 
  Flame, 
  Phone, 
  Wifi, 
  Loader, 
  CheckCircle,
  HelpCircle
} from 'lucide-react';

const PayBills = () => {
  const { wallet, fetchWallet, triggerToast } = useAuth();
  const navigate = useNavigate();

  const [selectedUtility, setSelectedUtility] = useState(null); // e.g. { name: 'Electricity', icon: Zap, color: 'text-amber-400 bg-amber-500/10' }
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState(null); // stores success metadata
  const [error, setError] = useState('');

  // Predefined utilities grid matching the PDF
  const utilities = [
    { name: 'Electricity', icon: Zap, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    { name: 'Water', icon: Droplet, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    { name: 'Gas', icon: Flame, color: 'text-orange-400 bg-orange-500/10 border-orange-500/20' },
    { name: 'Mobile Recharge', icon: Phone, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { name: 'Internet', icon: Wifi, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' }
  ];

  const handleSelectUtility = (util) => {
    setError('');
    setAmount('');
    setSelectedUtility(util);
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payAmt = Number(amount);
    if (isNaN(payAmt) || payAmt <= 0) {
      setError('Please enter a valid bill amount.');
      return;
    }
    if (wallet && wallet.walletBalance < payAmt) {
      setError('Insufficient wallet balance to complete this checkout.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/bills/pay', {
        billType: selectedUtility.name,
        amount: payAmt
      });

      if (res.data.success) {
        triggerToast(`Paid ${selectedUtility.name} bill of ₹${payAmt.toLocaleString('en-IN')} successfully!`);
        fetchWallet(); // Reload wallet balance
        setSuccessReceipt({
          billType: selectedUtility.name,
          amount: payAmt,
          txId: res.data.transaction?._id || 'MOCK-TX-' + Math.floor(Math.random() * 100000),
          date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
        });
      } else {
        setError(res.data.message || 'Bill payment failed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Transaction error during bill checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successReceipt) {
    return (
      /* INSTANT SUCCESS RECEIPT PANEL */
      <div className="relative min-h-[calc(100vh-100px)] flex items-center justify-center px-4 animate-fade-in">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] ambient-glow rounded-full -z-10" />
        
        <div className="w-full max-w-md p-8 rounded-2xl glass-panel shadow-2xl border border-slate-800 text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 mb-6">
            <CheckCircle className="w-8 h-8 animate-bounce" />
          </div>

          <h2 className="text-2xl font-bold text-white mb-2">Payment Successful</h2>
          <p className="text-sm text-slate-400 mb-6">Your utility bill has been processed successfully.</p>

          <div className="w-full p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-3.5 text-left text-xs mb-8">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Service Category</span>
              <span className="font-semibold text-slate-200">{successReceipt.billType}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Deducted Amount</span>
              <span className="font-bold text-brand-400 text-sm">₹{successReceipt.amount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Transaction ID</span>
              <span className="font-mono text-slate-350 text-[10px] select-all">{successReceipt.txId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Date</span>
              <span className="text-slate-300">{successReceipt.date}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-500 text-white font-semibold text-xs rounded-xl shadow-lg transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[calc(100vh-100px)] flex items-center justify-center px-4 py-8">
      {/* Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] ambient-glow rounded-full -z-10" />

      <div className="w-full max-w-md p-6 rounded-2xl glass-panel shadow-2xl border border-slate-800 flex flex-col">
        
        {/* Navigation */}
        <button 
          onClick={() => {
            if (selectedUtility) {
              setSelectedUtility(null);
            } else {
              navigate('/dashboard');
            }
          }}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors mb-6 self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> {selectedUtility ? 'Change Utility' : 'Back to Console'}
        </button>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-white">
            {selectedUtility ? `Pay ${selectedUtility.name} Bill` : 'Pay Utility Bills'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {selectedUtility 
              ? `Enter your account parameters and billing cost below to pay.` 
              : 'Choose a billing partner from the grid options below to checkout.'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-400 text-xs">
            {error}
          </div>
        )}

        {!selectedUtility ? (
          /* STEP 1: UTILITY GRID SELECTOR */
          <div className="grid grid-cols-2 gap-3">
            {utilities.map((util) => {
              const Icon = util.icon;
              return (
                <button
                  key={util.name}
                  onClick={() => handleSelectUtility(util)}
                  className="p-4 rounded-xl bg-slate-900 border border-slate-850 hover:border-brand-500 hover:bg-slate-850 transition-all flex flex-col items-center justify-center text-center gap-3 group"
                >
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-105 ${util.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-200 group-hover:text-white">{util.name}</span>
                </button>
              );
            })}
          </div>
        ) : (
          /* STEP 2: BILL PAYMENT CHECKOUT FORM */
          <form onSubmit={handlePaySubmit} className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
            {/* Display Active Selection banner */}
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${selectedUtility.color}`}>
                <selectedUtility.icon className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-slate-200">{selectedUtility.name} Utility Channel</span>
            </div>

            {/* Bill Account Parameter Simulation */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-405 block">Account Number / Consumer ID</label>
              <input
                type="text"
                required
                placeholder={`Enter ${selectedUtility.name} ID`}
                className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 focus:border-brand-500 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-colors"
              />
            </div>

            {/* Bill Amount */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <label className="font-semibold text-slate-405">Billing Amount (INR)</label>
                <span className="text-slate-400">
                  Balance: ₹{wallet ? wallet.walletBalance.toLocaleString('en-IN') : '0.00'}
                </span>
              </div>
              <div className="relative">
                <span className="absolute left-4 top-3 text-sm text-slate-450 font-semibold">₹</span>
                <input
                  type="number"
                  required
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-4 py-2.5 bg-slate-900 border border-slate-800 focus:border-brand-500 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-colors"
                />
              </div>
            </div>

            {/* Checkouts Indicator */}
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-brand-400 flex-shrink-0" />
              <span className="text-[10px] text-slate-500 leading-normal">
                Funds are immediately debited from your active balance. Make sure payment parameters are correct.
              </span>
            </div>

            {/* Settle Bill Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-500 disabled:bg-brand-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-brand-500/10 transition-all mt-4"
            >
              {submitting ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" /> Authorizing Payment...
                </>
              ) : (
                `Pay ₹${Number(amount || 0).toLocaleString('en-IN')} Secured`
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

export default PayBills;
