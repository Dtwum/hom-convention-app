import { useState, useEffect, useCallback } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { DataProvider } from "./contexts/DataContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import GuestPortal from "./portals/GuestPortal";
import AdminPortal from "./portals/AdminPortal";
import AuthScreen from "./screens/AuthScreen";
import AdminSetup from "./screens/AdminSetup";
import "./styles/globals.css";

function AppRouter() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="app-loading">
        <div className="loading-cross">✝</div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) return <AuthScreen />;
  if (user.role === "admin_pending") return <AdminSetup />;
  if (user.role === "admin") return <AdminPortal />;
  return <GuestPortal />;
}

export default function App() {
  return (
    <NotificationProvider>
      <DataProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </DataProvider>
    </NotificationProvider>
  );
}
