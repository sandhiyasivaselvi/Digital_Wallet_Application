import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import api from '../services/api';
import { 
  Plus, 
  Send, 
  QrCode, 
  Receipt, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CreditCard, 
  Smartphone, 
  Loader, 
  X,
  UserCheck
} from 'lucide-react';

const Dashboard = () => {
  const { user, wallet, fetchWallet, triggerToast } = useAuth();
  const navigate = useNavigate();

  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loadingTx, setLoadingTx] = useState(true);
  const [showAddMoney, setShowAddMoney] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [depositing, setDepositing] = useState(false);

  // Fetch recent transactions on mount
  const fetchRecentTransactions = async () => {
    try {
      setLoadingTx(true);
      const res = await api.get('/transactions');
      if (res.data.success) {
        // Take the latest 3 transactions
        setRecentTransactions(res.data.transactions.slice(0, 3));
      }
    } catch (err) {
      console.error('Failed to load transactions on dashboard', err);
    } finally {
      setLoadingTx(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchWallet();
      fetchRecentTransactions();
    }
  }, [user]);

  const handleDepositSubmit = async (e) => {
    e.preventDefault();
    const amount = Number(depositAmount);
    if (isNaN(amount) || amount <= 0) {
      triggerToast('Please enter a valid deposit amount.', 'error');
      return;
    }

    setDepositing(true);
    try {
      const res = await api.post('/wallet/add-money', { amount });
      if (res.data.success) {
        triggerToast(`₹${amount.toLocaleString('en-IN')} added successfully via ${paymentMethod}!`);
        setDepositAmount('');
        setShowAddMoney(false);
        fetchWallet(); // Reload wallet balance
        fetchRecentTransactions(); // Reload transactions feed
      } else {
        triggerToast(res.data.message || 'Deposit failed.', 'error');
      }
    } catch (err) {
      triggerToast(err.response?.data?.message || 'Error executing deposit.', 'error');
    } finally {
      setDepositing(false);
    }
  };

  // Preset quick fill amounts
  const presets = [500, 1000, 5000];

  // Quick-send contacts seed list
  const quickContacts = [
    { name: 'Jane Smith', phone: '8765432109', init: 'JS' },
    { name: 'Quick Merchant', phone: '7654321098', init: 'QM' }
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* Welcome Greeting */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white">Hello, {user?.name}!</h1>
        <p className="text-slate-400 text-xs mt-1">Welcome back. Manage your digital assets and transactions securely.</p>
      </div>

      {/* Grid: Wallet Card & Quick Contacts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Premium Digital Wallet Card (Visa/Mastercard Style) */}
        <div className="lg:col-span-2 rounded-3xl p-6 relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-700 border border-brand-500/20 shadow-2xl flex flex-col justify-between min-h-[220px]">
          {/* Card branding overlay background */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-12 translate-x-12 pointer-events-none" />
          
          <div className="flex justify-between items-start z-10">
            <div className="space-y-1">
              <span className="text-[10px] text-brand-100 uppercase tracking-widest font-bold opacity-80">Wallet Account Balance</span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                ₹{wallet ? wallet.walletBalance.toLocaleString('en-IN') : '0.00'}
              </h2>
            </div>
            <div className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-[10px] text-white font-semibold">
              PaySphere Pay
            </div>
          </div>

          <div className="space-y-4 z-10 mt-6">
            <div className="space-y-1">
              <span className="text-[10px] text-brand-100 uppercase tracking-widest font-bold opacity-60">Wallet ID</span>
              <p className="font-mono text-sm md:text-base text-slate-100 font-semibold tracking-wider select-all">
                {wallet ? wallet.walletId : 'W-LOADING-000'}
              </p>
            </div>

            <div className="flex justify-between items-center text-xs">
              <div>
                <span className="text-[9px] text-brand-200 uppercase tracking-wider block opacity-60">Card Holder</span>
                <span className="font-semibold text-white">{user?.name}</span>
              </div>
              <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full bg-rose-500/80" />
                <div className="w-6 h-6 rounded-full bg-amber-500/80" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Send Sidebar Section */}
        <div className="p-6 rounded-3xl glass-panel border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-200 mb-4">Quick Send Contacts</h3>
            <div className="flex items-center gap-4">
              {quickContacts.map((contact, i) => (
                <button
                  key={i}
                  onClick={() => navigate(`/send-money?to=${contact.phone}`)}
                  className="flex flex-col items-center gap-1.5 group"
                >
                  <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 group-hover:border-brand-500 flex items-center justify-center text-brand-400 group-hover:text-brand-300 font-bold transition-all shadow-inner">
                    {contact.init}
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium group-hover:text-slate-200 transition-colors">
                    {contact.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <Link
            to="/send-money"
            className="w-full py-2.5 mt-6 text-center text-xs font-semibold bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-slate-100 border border-slate-800 hover:border-slate-700 rounded-xl flex items-center justify-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" /> Add New Recipient
          </Link>
        </div>

      </div>

      {/* Grid: Action Buttons Shortcuts */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          onClick={() => setShowAddMoney(true)}
          className="p-4 rounded-2xl glass-panel glass-card-hover text-left flex flex-col justify-between min-h-[110px]"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
            <Plus className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-200">Add Money</span>
        </button>

        <button
          onClick={() => navigate('/send-money')}
          className="p-4 rounded-2xl glass-panel glass-card-hover text-left flex flex-col justify-between min-h-[110px]"
        >
          <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 mb-4">
            <Send className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-200">Send Funds</span>
        </button>

        <button
          onClick={() => navigate('/scan-pay')}
          className="p-4 rounded-2xl glass-panel glass-card-hover text-left flex flex-col justify-between min-h-[110px]"
        >
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
            <QrCode className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-200">Scan QR</span>
        </button>

        <button
          onClick={() => navigate('/pay-bills')}
          className="p-4 rounded-2xl glass-panel glass-card-hover text-left flex flex-col justify-between min-h-[110px]"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4">
            <Receipt className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-200">Pay Bills</span>
        </button>
      </div>

      {/* Recent Activity Section */}
      <div className="p-6 rounded-3xl glass-panel border border-slate-800">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-bold text-sm text-slate-200">Recent Transactions</h3>
          <Link to="/transactions" className="text-xs text-brand-400 hover:underline">
            View All History
          </Link>
        </div>

        {loadingTx ? (
          <div className="flex flex-col items-center justify-center py-10">
            <Loader className="w-6 h-6 text-brand-500 animate-spin mb-2" />
            <span className="text-xs text-slate-500">Retrieving ledger feed...</span>
          </div>
        ) : recentTransactions.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-500">
            No transactions found yet. Complete a transfer to seed your ledger.
          </div>
        ) : (
          <div className="space-y-4">
            {recentTransactions.map((tx) => {
              const isDebit = tx.senderId === user?.id && tx.transactionType !== 'Refund';
              const Icon = isDebit ? ArrowUpRight : ArrowDownLeft;
              const iconStyles = isDebit 
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';

              return (
                <div
                  key={tx._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-slate-850 hover:border-slate-800 transition-colors text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${iconStyles}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-200">
                        {tx.transactionType === 'Bill Payment' 
                          ? `Utility Paid: ${tx.billDetails?.billType}` 
                          : tx.transactionType === 'Refund' 
                          ? 'Wallet Deposit' 
                          : isDebit 
                          ? `Sent to ${tx.receiverName}` 
                          : `Received from ${tx.senderName}`}
                      </p>
                      <span className="text-[10px] text-slate-500 mt-0.5 block">
                        {new Date(tx.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })} at{' '}
                        {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-sm ${isDebit ? 'text-rose-450' : 'text-emerald-400'}`}>
                      {isDebit ? '-' : '+'}₹{tx.amount.toLocaleString('en-IN')}
                    </p>
                    <span className="text-[9px] px-2 py-0.5 mt-1 rounded bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/10 uppercase inline-block">
                      {tx.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Money Modal dialog overlay */}
      {showAddMoney && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl relative">
            
            <button 
              onClick={() => setShowAddMoney(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-250 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-bold text-base text-white mb-2">Add Money to Wallet</h3>
            <p className="text-xs text-slate-400 mb-6">Load funds into your digital wallet instantly via secured checkout channels.</p>

            <form onSubmit={handleDepositSubmit} className="space-y-4">
              
              {/* Preset Amounts */}
              <div className="grid grid-cols-3 gap-2">
                {presets.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDepositAmount(val.toString())}
                    className="py-2 rounded-xl bg-slate-850 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-all"
                  >
                    +₹{val.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>

              {/* Amount input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-450 uppercase block">Deposit Amount (INR)</label>
                <div className="relative">
                  <span className="absolute left-4 top-3 text-sm text-slate-400 font-semibold">₹</span>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="Enter amount"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full pl-8 pr-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-brand-500 rounded-xl text-sm text-white placeholder-slate-600 outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-450 uppercase block">Payment Channel</label>
                <div className="grid grid-cols-3 gap-2">
                  {['UPI', 'Card', 'Net Banking'].map((method) => {
                    const active = paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className={`py-2 px-1 rounded-xl text-xs font-semibold border transition-all ${
                          active 
                            ? 'bg-brand-500/10 text-brand-400 border-brand-500/30' 
                            : 'bg-slate-950 text-slate-400 border-slate-850 hover:border-slate-800'
                        }`}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Gateway secure indicators */}
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-[10px] text-slate-500 leading-normal">
                  You are completing a mock payment sandbox checkout. Your credentials are encrypted.
                </span>
              </div>

              {/* Submit Deposit */}
              <button
                type="submit"
                disabled={depositing}
                className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-500 disabled:bg-brand-800 disabled:cursor-not-allowed text-white font-medium text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-brand-500/10 hover:shadow-brand-500/25 transition-all mt-6"
              >
                {depositing ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" /> Verifying Payment...
                  </>
                ) : (
                  `Load ₹${Number(depositAmount || 0).toLocaleString('en-IN')} Secured`
                )}
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};

export default Dashboard;
