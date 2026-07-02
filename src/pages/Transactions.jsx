import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import api from '../services/api';
import { 
  ArrowLeft, 
  Search, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Copy, 
  Loader, 
  Filter 
} from 'lucide-react';

const Transactions = () => {
  const { user, triggerToast } = useAuth();
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All'); // 'All', 'Money Sent', 'Money Received', 'Bill Payment', 'Refund'

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const res = await api.get('/transactions');
      if (res.data.success) {
        setTransactions(res.data.transactions);
      }
    } catch (err) {
      triggerToast('Failed to fetch transactions ledger.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchTransactions();
    }
  }, [user]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    triggerToast('Transaction ID copied!');
  };

  // Filter types list
  const filters = [
    { label: 'All', value: 'All' },
    { label: 'Sent', value: 'Money Sent' },
    { label: 'Received', value: 'Money Received' },
    { label: 'Bills', value: 'Bill Payment' },
    { label: 'Refunds/Deposits', value: 'Refund' }
  ];

  // Apply search query and category filters
  const filteredTxs = transactions.filter((tx) => {
    const matchesFilter = activeFilter === 'All' || tx.transactionType === activeFilter;
    
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      tx._id.toLowerCase().includes(searchLower) ||
      tx.senderName.toLowerCase().includes(searchLower) ||
      tx.receiverName.toLowerCase().includes(searchLower) ||
      (tx.billDetails?.billType && tx.billDetails.billType.toLowerCase().includes(searchLower));

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Back & Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <button 
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Console
          </button>
          <h1 className="text-2xl font-bold text-white">Transaction History</h1>
          <p className="text-slate-400 text-xs mt-1">Audit and review all your wallet transactions in detail.</p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-xs w-full">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name, ID, or bill..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 focus:border-brand-500 rounded-xl text-xs text-white placeholder-slate-600 outline-none transition-colors"
          />
        </div>
      </div>

      {/* Filter Options Pills */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-900 pb-4">
        <Filter className="w-3.5 h-3.5 text-slate-500 mr-2" />
        {filters.map((f) => {
          const active = activeFilter === f.value;
          return (
            <button
              key={f.value}
              onClick={() => setActiveFilter(f.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                active 
                  ? 'bg-brand-600 text-white border-brand-500 shadow-md' 
                  : 'bg-slate-900/60 text-slate-400 border-slate-850 hover:border-slate-800'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Transactions Ledger Panel */}
      <div className="rounded-2xl glass-panel border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader className="w-8 h-8 text-brand-500 animate-spin mb-3" />
            <span className="text-xs text-slate-550">Compiling transaction ledger...</span>
          </div>
        ) : filteredTxs.length === 0 ? (
          <div className="text-center py-20 text-xs text-slate-500">
            No matching transactions found. Try updating your filters or search terms.
          </div>
        ) : (
          <div className="divide-y divide-slate-850">
            {filteredTxs.map((tx) => {
              const isDebit = tx.senderId === user?.id && tx.transactionType !== 'Refund';
              const DirectionIcon = isDebit ? ArrowUpRight : ArrowDownLeft;
              const accentColor = isDebit ? 'text-rose-450' : 'text-emerald-400';
              const iconStyles = isDebit 
                ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400';

              return (
                <div
                  key={tx._id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-900/20 transition-colors text-xs"
                >
                  {/* Left Column: Icon and Info */}
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${iconStyles}`}>
                      <DirectionIcon className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-slate-200">
                        {tx.transactionType === 'Bill Payment' 
                          ? `Paid Utility Bill: ${tx.billDetails?.billType}` 
                          : tx.transactionType === 'Refund' 
                          ? 'Deposited Balance' 
                          : isDebit 
                          ? `Transferred to ${tx.receiverName}` 
                          : `Received from ${tx.senderName}`}
                      </p>
                      
                      {/* Copyable transaction hash */}
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <span className="font-mono">ID: {tx._id}</span>
                        <button 
                          onClick={() => copyToClipboard(tx._id)}
                          className="p-0.5 rounded hover:bg-slate-800 text-slate-500 hover:text-slate-300 transition-colors"
                          title="Copy Transaction ID"
                        >
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Center Column: Date and Metadata */}
                  <div className="sm:text-center text-slate-450 text-[10px] space-y-0.5">
                    <p className="font-medium">
                      {new Date(tx.createdAt).toLocaleDateString(undefined, { 
                        weekday: 'short', 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </p>
                    <p className="opacity-80">
                      {new Date(tx.createdAt).toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit',
                        second: '2-digit' 
                      })}
                    </p>
                  </div>

                  {/* Right Column: Amount and Status badge */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2">
                    <p className={`font-extrabold text-sm md:text-base ${accentColor}`}>
                      {isDebit ? '-' : '+'}₹{tx.amount.toLocaleString('en-IN')}
                    </p>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-semibold border border-emerald-500/10 uppercase text-[9px] tracking-wide inline-block">
                      {tx.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};

export default Transactions;
