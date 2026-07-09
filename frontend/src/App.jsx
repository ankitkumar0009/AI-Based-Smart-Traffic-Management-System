import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { LiveSimulationProvider } from './context/LiveSimulationContext';
import { ToastContainer } from 'react-toastify';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import LiveMap from './pages/LiveMap';
import Analytics from './pages/Analytics';
import AdminDashboard from './pages/AdminDashboard';
import AIPredictions from './pages/AIPredictions';
import Reports from './pages/Reports';
import Vehicles from './pages/Vehicles';
import Signals from './pages/Signals';
import Roads from './pages/Roads';
import Emergency from './pages/Emergency';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

function App() {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-dark text-primary font-bold text-xl">Initializing Command Center...</div>;

  return (
    <LiveSimulationProvider>
      <Router>
        <ToastContainer position="top-right" autoClose={3000} theme="colored" />
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
          
          {/* Protected Routes */}
          <Route path="/" element={user ? <Layout /> : <Navigate to="/login" />}>
            <Route index element={<Dashboard />} />
            <Route path="map" element={<LiveMap />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="admin" element={user?.role === 'Admin' ? <AdminDashboard /> : <Navigate to="/" />} />
            <Route path="predictions" element={<AIPredictions />} />
            <Route path="reports" element={<Reports />} />
            <Route path="vehicles" element={<Vehicles />} />
            <Route path="roads" element={<Roads />} />
            <Route path="signals" element={<Signals />} />
            <Route path="emergency" element={<Emergency />} />
            <Route path="profile" element={<Profile />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </LiveSimulationProvider>
  );
}

export default App;
