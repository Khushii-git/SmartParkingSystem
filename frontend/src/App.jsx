import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

import Navbar from './components/Navbar';
import Toast from './components/Toast';

import PrivateRoute from './routes/PrivateRoute';
import AdminRoute from './routes/AdminRoute';

// Landing
import LandingPage from './pages/LandingPage';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// User Pages
import Dashboard from './pages/user/Dashboard';
import BookSlot from './pages/user/BookSlot';
import MyBookings from './pages/user/MyBookings';
import BookingDetail from './pages/user/BookingDetail';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageAreas from './pages/admin/ManageAreas';
import AllBookings from './pages/admin/AllBookings';
import Revenue from './pages/admin/Revenue';
import EntryGate from './pages/admin/EntryGate';
import ExitGate from './pages/admin/ExitGate';

// Layout wrapper that includes Navbar (used for authenticated pages)
const NavbarLayout = () => (
  <div className="min-h-screen flex flex-col font-sans bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white transition-colors duration-300">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
  </div>
);

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Toast />
          <Routes>
            {/* Public — no Navbar */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Authenticated routes — with Navbar layout */}
            <Route element={<NavbarLayout />}>
              {/* User routes */}
              <Route element={<PrivateRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/book/:areaId" element={<BookSlot />} />
                <Route path="/my-bookings" element={<MyBookings />} />
                <Route path="/bookings/:id" element={<BookingDetail />} />
              </Route>

              {/* Admin routes */}
              <Route element={<AdminRoute />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/areas" element={<ManageAreas />} />
                <Route path="/admin/bookings" element={<AllBookings />} />
                <Route path="/admin/revenue" element={<Revenue />} />
                <Route path="/admin/entry-gate" element={<EntryGate />} />
                <Route path="/admin/exit-gate" element={<ExitGate />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
