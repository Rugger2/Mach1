import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import UsersPage from './pages/UsersPage';
import HRConnectorsPage from './pages/HRConnectorsPage';
import ApplicationsPage from './pages/ApplicationsPage';
import RulesPage from './pages/RulesPage';
import ADConnectionsPage from './pages/ADConnectionsPage';
import Layout from './components/Layout';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout />
              </PrivateRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="hr-connectors" element={<HRConnectorsPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="rules" element={<RulesPage />} />
            <Route path="ad-connections" element={<ADConnectionsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
