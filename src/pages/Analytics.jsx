import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import api from '../services/api';
import { 
  ArrowLeft, 
  Loader, 
  TrendingUp, 
  DollarSign, 
  Calendar,
  PieChart as PieIcon
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Cell,
  Pie,
  Legend
} from 'recharts';

const Analytics = () => {
  const { user, triggerToast } = useAuth();
  const navigate = useNavigate();

  const [analyticsData, setAnalyticsData] = useState({
    monthlySpend: 0,
    categoryData: [],
    trendData: []
  });
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await api.get('/analytics/summary');
      if (res.data.success) {
        setAnalyticsData({
          monthlySpend: res.data.monthlySpend,
          categoryData: res.data.categoryData,
          trendData: res.data.trendData
        });
      }
    } catch (err) {
      triggerToast('Failed to load financial metrics.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user]);

  // Premium HSL-tailored colors for chart nodes
  const COLORS = ['#0e91eb', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Header */}
      <div>
        <button 
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Console
        </button>
        <h1 className="text-2xl font-bold text-white">Financial Insights</h1>
        <p className="text-slate-400 text-xs mt-1">Analyze your spending metrics, category ratios, and balance trends.</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader className="w-8 h-8 text-brand-500 animate-spin mb-3" />
          <span className="text-xs text-slate-550">Processing analytical models...</span>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Top Row Overview Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-850 flex items-center justify-between">
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">30-Day Total Spending</span>
                <h3 className="text-2xl font-black text-white">
                  ₹{analyticsData.monthlySpend.toLocaleString('en-IN')}
                </h3>
                <span className="text-[10px] text-brand-400 font-semibold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> Active Outbound Ledger
                </span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 shadow-inner">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-850 flex items-center justify-between">
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">Primary Expense Category</span>
                <h3 className="text-base font-bold text-white">
                  {analyticsData.categoryData.length > 0 
                    ? [...analyticsData.categoryData].sort((a,b) => b.value - a.value)[0]?.name 
                    : 'N/A'}
                </h3>
                <span className="text-[10px] text-indigo-400 font-semibold flex items-center gap-1">
                  <PieIcon className="w-3.5 h-3.5" /> Category Split
                </span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-inner">
                <PieIcon className="w-6 h-6" />
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-900/60 border border-slate-850 flex items-center justify-between">
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block">Current Sequence Scope</span>
                <h3 className="text-2xl font-black text-white">
                  {analyticsData.trendData.length} entries
                </h3>
                <span className="text-[10px] text-amber-400 font-semibold flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> History Timeline
                </span>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-inner">
                <Calendar className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Core Visual Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Pie Chart: Spending by Category */}
            <div className="p-6 rounded-3xl glass-panel border border-slate-800 flex flex-col min-h-[360px]">
              <h3 className="font-bold text-sm text-slate-200 mb-6">Spending Category Breakdown</h3>
              <div className="flex-1 w-full relative min-h-[220px] flex items-center justify-center">
                {analyticsData.categoryData.length === 0 || (analyticsData.categoryData.length === 1 && analyticsData.categoryData[0].value === 0) ? (
                  <span className="text-xs text-slate-500">No category parameters logged yet.</span>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie
                        data={analyticsData.categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {analyticsData.categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                          borderColor: 'rgba(255, 255, 255, 0.08)',
                          borderRadius: '12px',
                          color: '#fff',
                          fontSize: '11px'
                        }}
                        formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Amount']}
                      />
                      <Legend 
                        verticalAlign="bottom" 
                        height={36} 
                        iconType="circle"
                        iconSize={8}
                        wrapperStyle={{ fontSize: '10px', color: '#94a3b8' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Area Chart: Wallet Balance Trend */}
            <div className="p-6 rounded-3xl glass-panel border border-slate-800 flex flex-col min-h-[360px]">
              <h3 className="font-bold text-sm text-slate-200 mb-6">Wallet Balance History Trend</h3>
              <div className="flex-1 w-full relative min-h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={analyticsData.trendData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0e91eb" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#0e91eb" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey="date" 
                      stroke="#475569" 
                      fontSize={9}
                      tickLine={false}
                    />
                    <YAxis 
                      stroke="#475569" 
                      fontSize={9}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                        borderColor: 'rgba(255, 255, 255, 0.08)',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '11px'
                      }}
                      formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Balance']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="balance" 
                      stroke="#0e91eb" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#colorBalance)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};

export default Analytics;
