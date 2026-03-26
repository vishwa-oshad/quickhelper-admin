import { useEffect, useState, type JSX } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "./firebase/firebaseConfig";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Providers from "./pages/Providers";
import WorkerApprovals from "./pages/WorkerApprovals";
import Bookings from "./pages/Bookings";
import AnalyticsReports from "./pages/AnalyticsReports";
import CommissionSettings from "./pages/CommissionSettings";
import ServiceCategories from "./pages/ServiceCategories";
import ServiceManagement from "./pages/ServiceManagement";

type ProtectedRouteProps = {
  user: User | null;
  children: JSX.Element;
};

function ProtectedRoute({ user, children }: ProtectedRouteProps) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AppLayout() {
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Failed to logout:", error);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar onLogout={handleLogout} />
      <main className="page-wrap">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/users" element={<Users />} />
          <Route path="/providers" element={<Providers />} />
          <Route path="/worker-approvals" element={<WorkerApprovals />} />
          <Route path="/bookings" element={<Bookings />} />
          <Route path="/analytics" element={<AnalyticsReports />} />
          <Route path="/commission" element={<CommissionSettings />} />
          <Route path="/service-categories" element={<ServiceCategories />} />
          <Route path="/service-management" element={<ServiceManagement />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return <div className="status-screen">Checking authentication...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute user={user}>
              <AppLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
