import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './services/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import SendMoney from './pages/SendMoney';
import ScanPay from './pages/ScanPay';
import Transactions from './pages/Transactions';
import PayBills from './pages/PayBills';
import Analytics from './pages/Analytics';
import { Loader } from 'lucide-react';

// Protected Route Guard (Redirects to Login if unauthenticated)
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <GlobalLoader />;
  return user ? children : <Navigate to="/login" replace />;
};

// Anonymous Route Guard (Redirects to Dashboard if already logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <GlobalLoader />;
  return !user ? children : <Navigate to="/dashboard" replace />;
};

// Frosted Global Page Loader
const GlobalLoader = () => (
  <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-md">
    <Loader className="w-10 h-10 text-brand-500 animate-spin mb-4" />
    <p className="text-slate-400 text-sm font-medium animate-pulse">Syncing PaySphere account...</p>
  </div>
);

// Inner Content Component to access useAuth context
const AppContent = () => {
  const { user, loading, toast } = useAuth();
  const location = useLocation();

  if (loading) {
    return <GlobalLoader />;
  }

  // Determine if we should show the sidebar (only if logged in and not on the landing page)
  const showSidebar = user && location.pathname !== '/';

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 selection:bg-brand-500/30 selection:text-brand-300">
      {/* Top Navigation */}
      <Navbar />

      <div className="flex flex-1 relative">
        {/* Responsive Sidebar */}
        {showSidebar && <Sidebar />}

        {/* Core Content Area */}
        <main className={`flex-1 p-4 md:p-8 ${showSidebar ? 'pb-20 md:pb-8' : 'w-full'}`}>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } 
            />
            <Route 
              path="/register" 
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              } 
            />

            {/* Protected Routes */}
            <Route 
              path="/dashboard" 
              element={
                <PrivateRoute>
                  <Dashboard />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/send-money" 
              element={
                <PrivateRoute>
                  <SendMoney />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/scan-pay" 
              element={
                <PrivateRoute>
                  <ScanPay />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/transactions" 
              element={
                <PrivateRoute>
                  <Transactions />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/pay-bills" 
              element={
                <PrivateRoute>
                  <PayBills />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/analytics" 
              element={
                <PrivateRoute>
                  <Analytics />
                </PrivateRoute>
              } 
            />

            {/* Fallback Catch-All */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* Floating Alerts Toast */}
      <Toast toast={toast} />
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </Router>
  );
};

export default App;
