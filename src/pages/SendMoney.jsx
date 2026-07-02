import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import api from '../services/api';
import { Send, ArrowLeft, Loader, CheckCircle } from 'lucide-react';

const SendMoney = () => {
  const { wallet, fetchWallet, triggerToast } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  // Auto-populate recipient from URL query search parameters if present (e.g. from Dashboard contact)
  useEffect(() => {
    const toParam = searchParams.get('to');
    if (toParam) {
      setRecipient(toParam);
    }
  }, [searchParams]);

  const handleNextStep = (e) => {
    e.preventDefault();
    setError('');

    const transAmt = Number(amount);
    if (!recipient) {
      setError('Please provide a recipient Phone number or Wallet ID.');
      return;
    }
    if (isNaN(transAmt) || transAmt <= 0) {
      setError('Please enter a valid amount greater than zero.');
      return;
    }
    if (wallet && wallet.walletBalance < transAmt) {
      setError('Insufficient wallet balance to perform this transfer.');
      return;
    }

    setShowConfirm(true);
  };

  const handleConfirmTransfer = async () => {
    setSubmitting(true);
    setError('');
    
    try {
      const res = await api.post('/wallet/send-money', {
        recipientIdentifier: recipient,
        amount: Number(amount)
      });

      if (res.data.success) {
        triggerToast(`Sent ₹${Number(amount).toLocaleString('en-IN')} successfully!`);
        fetchWallet(); // Refresh balance
        navigate('/dashboard');
      } else {
        setError(res.data.message || 'Transfer failed.');
        setShowConfirm(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete transfer.');
      setShowConfirm(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-100px)] flex items-center justify-center px-4">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] ambient-glow rounded-full -z-10" />

      <div className="w-full max-w-md p-8 rounded-2xl glass-panel shadow-2xl border border-slate-800">
        
        {/* Back navigation */}
        <button 
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
        </button>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-white">Send Money</h2>
          <p className="text-xs text-slate-400 mt-1">Transfer funds instantly to any registered user on PaySphere.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-400 text-xs">
            {error}
          </div>
        )}

        {!showConfirm ? (
          /* Step 1: Input details */
          <form onSubmit={handleNextStep} className="space-y-5">
            {/* Recipient Details */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-405 block">Recipient Identifier</label>
              <input
                type="text"
                required
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Enter Wallet ID or Phone number"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-800 focus:border-brand-500 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-colors"
              />
              <span className="text-[10px] text-slate-500 block">
                Verify recipient's 10-digit phone number or unique Wallet ID (e.g. W-JANE-888).
              </span>
            </div>

            {/* Transfer Amount */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <label className="font-semibold text-slate-405">Amount (INR)</label>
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
                  className="w-full pl-8 pr-4 py-3 bg-slate-900 border border-slate-800 focus:border-brand-500 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-colors"
                />
              </div>
            </div>

            {/* Next Button */}
            <button
              type="submit"
              className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-500 text-white font-medium text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-brand-500/10 hover:shadow-brand-500/25 transition-all mt-6"
            >
              Continue <Send className="w-4 h-4" />
            </button>
          </form>
        ) : (
          /* Step 2: Confirm invoice */
          <div className="space-y-6">
            <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-850 space-y-4">
              <div className="flex justify-between items-center text-xs border-b border-slate-850 pb-2">
                <span className="text-slate-400">Recipient Identifier</span>
                <span className="text-slate-205 font-mono font-medium">{recipient}</span>
              </div>
              <div className="flex justify-between items-center text-xs border-b border-slate-850 pb-2">
                <span className="text-slate-400">Transfer Type</span>
                <span className="text-slate-205 font-medium">P2P Wallet Transfer</span>
              </div>
              <div className="flex justify-between items-center text-xs pt-1">
                <span className="text-slate-400 font-bold">Amount to Send</span>
                <span className="text-brand-400 font-bold text-base">₹{Number(amount).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-3 px-4 bg-slate-905 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 text-xs font-semibold rounded-xl transition-colors"
              >
                Edit
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmTransfer}
                className="flex-1 py-3 px-4 bg-brand-600 hover:bg-brand-500 disabled:bg-brand-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-brand-500/10 transition-all"
              >
                {submitting ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" /> Transferring...
                  </>
                ) : (
                  <>
                    Confirm Pay <CheckCircle className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default SendMoney;
