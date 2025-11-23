import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function RequireAuth({ roles = [] }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) return <div className="p-6">Loading…</div>;
    if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

    const hasRole = roles.length === 0 || roles.some(r => user.roles?.includes(r));
    if (!hasRole) {
        // If user doesn't have required role, redirect based on their actual role
        const userRoles = user.roles || [];
        if (userRoles.includes('admin')) {
            return <Navigate to="/admin" replace />;
        } else if (userRoles.includes('guide')) {
            return <Navigate to="/guide/dashboard" replace />;
        } else if (userRoles.includes('vehicle_owner')) {
            return <Navigate to="/owner/dashboard" replace />;
        } else {
            return <Navigate to="/home" replace />;
        }
    }

    return <Outlet />;
}
