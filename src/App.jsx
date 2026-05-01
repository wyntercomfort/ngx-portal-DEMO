import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import SuppliesPage from './pages/SuppliesPage';
import MarketingPage from './pages/MarketingPage';
import DocumentsPage from './pages/DocumentsPage';
import CustomOrderPage from './pages/CustomOrderPage';
import AccountPage from './pages/AccountPage';
import OrderHistoryPage from './pages/OrderHistoryPage';
import './App.css';

function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="loading-logo">
        <div style={{ fontSize: 24, fontWeight: 700, color: '#10497c' }}>Neurogenx</div>
        <div className="loading-spinner" />
      </div>
    </div>
  );
}

function ProtectedRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/supplies" element={<SuppliesPage />} />
        <Route path="/orders" element={<OrderHistoryPage />} />
        <Route path="/marketing" element={<MarketingPage />} />
        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="/custom-order" element={<CustomOrderPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

function PublicRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to="/" replace />;
  return <LoginPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicRoutes />} />
          <Route path="/*" element={<ProtectedRoutes />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
