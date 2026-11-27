import { Navigate, Route, Routes } from 'react-router-dom';

import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';
import UserLayout from '../layouts/UserLayout';
import AdminLayout from '../layouts/AdminLayout';
import { ROLES } from '../constants/roles';
import { useAuthStore } from '../store/authStore';

import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import UnauthorizedPage from '../pages/auth/UnauthorizedPage';
import UserDashboardPage from '../pages/user/UserDashboardPage';
import MyTicketsPage from '../pages/user/MyTicketsPage';
import CreateTicketPage from '../pages/user/CreateTicketPage';
import UserTicketDetailsPage from '../pages/user/UserTicketDetailsPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AllTicketsPage from '../pages/admin/AllTicketsPage';
import AdminTicketDetailsPage from '../pages/admin/AdminTicketDetailsPage';
import ProfilePage from '../pages/ProfilePage';
import NotFoundPage from '../pages/NotFoundPage';

function RootRedirect() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === ROLES.ADMIN ? '/admin/dashboard' : '/user/dashboard'} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route element={<RoleBasedRoute allowedRoles={[ROLES.USER]} />}>
          <Route element={<UserLayout />}>
            <Route path="/user/dashboard" element={<UserDashboardPage />} />
            <Route path="/user/tickets" element={<MyTicketsPage />} />
            <Route path="/user/tickets/create" element={<CreateTicketPage />} />
            <Route path="/user/tickets/:ticketId" element={<UserTicketDetailsPage />} />
            <Route path="/user/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route element={<RoleBasedRoute allowedRoles={[ROLES.ADMIN]} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/tickets" element={<AllTicketsPage />} />
            <Route path="/admin/tickets/:ticketId" element={<AdminTicketDetailsPage />} />
            <Route path="/admin/profile" element={<ProfilePage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
