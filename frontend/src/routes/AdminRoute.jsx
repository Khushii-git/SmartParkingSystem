import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const AdminRoute = () => {
    const context = useAuth();
    if (!context) return <Loader />;

    const { user, isAdmin } = context;
    
    if (!user) return <Navigate to="/login" replace />;
    if (!isAdmin) return <Navigate to="/dashboard" replace />;
    
    return <Outlet />;
};

export default AdminRoute;
