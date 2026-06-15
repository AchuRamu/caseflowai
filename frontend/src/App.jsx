// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import AnalyzePage from "./pages/AnalyzePage";
import CasePage from "./pages/CasePage";

// Shared nav wrapper for authenticated pages
function AppShell({ children }) {
  return (
    <div style={{ minHeight: "100vh", background: "#F5F0E8" }}>
      {children}
    </div>
  );
}

// Redirect to login if not authenticated
function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: "60px", textAlign: "center", fontFamily: "Arial, sans-serif", color: "#8A9BB0" }}>Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <LoginPage mode="register" />} />
      <Route path="/dashboard" element={<PrivateRoute><AppShell><DashboardPage /></AppShell></PrivateRoute>} />
      <Route path="/analyze" element={<PrivateRoute><AppShell><AnalyzePage /></AppShell></PrivateRoute>} />
      <Route path="/cases/:id" element={<PrivateRoute><AppShell><CasePage /></AppShell></PrivateRoute>} />
      <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
