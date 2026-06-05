import { Routes, Route, Navigate } from "react-router-dom";
import { ROLES } from "./utils/constants.js";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import PublicRoute from "./routes/PublicRoute.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";

import LoginPage from "./pages/auth/LoginPage.jsx";
import RegisterPage from "./pages/auth/RegisterPage.jsx";
import ChangePasswordPage from "./pages/auth/ChangePasswordPage.jsx";

import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import UsersList from "./pages/admin/UsersList.jsx";
import UserDetails from "./pages/admin/UserDetails.jsx";
import StoresList from "./pages/admin/StoresList.jsx";
import StoreDetails from "./pages/admin/StoreDetails.jsx";
import CreateUser from "./pages/admin/CreateUser.jsx";
import CreateStore from "./pages/admin/CreateStore.jsx";

import StoreListing from "./pages/user/StoreListing.jsx";
import OwnerDashboard from "./pages/owner/OwnerDashboard.jsx";
import NotFound from "./pages/NotFound.jsx";

const App = () => (
  <Routes>
    {/* Public */}
    <Route
      path="/login"
      element={
        <PublicRoute>
          <LoginPage />
        </PublicRoute>
      }
    />
    <Route
      path="/register"
      element={
        <PublicRoute>
          <RegisterPage />
        </PublicRoute>
      }
    />

    {/* Authenticated area */}
    <Route
      element={
        <ProtectedRoute>
          <DashboardLayout />
        </ProtectedRoute>
      }
    >
      {/* Shared: change password (any authenticated user) */}
      <Route path="/change-password" element={<ChangePasswordPage />} />

      {/* Admin */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.SYSTEM_ADMIN]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={[ROLES.SYSTEM_ADMIN]}>
            <UsersList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users/create"
        element={
          <ProtectedRoute allowedRoles={[ROLES.SYSTEM_ADMIN]}>
            <CreateUser />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users/:id"
        element={
          <ProtectedRoute allowedRoles={[ROLES.SYSTEM_ADMIN]}>
            <UserDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/stores"
        element={
          <ProtectedRoute allowedRoles={[ROLES.SYSTEM_ADMIN]}>
            <StoresList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/stores/create"
        element={
          <ProtectedRoute allowedRoles={[ROLES.SYSTEM_ADMIN]}>
            <CreateStore />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/stores/:id"
        element={
          <ProtectedRoute allowedRoles={[ROLES.SYSTEM_ADMIN]}>
            <StoreDetails />
          </ProtectedRoute>
        }
      />

      {/* Normal user */}
      <Route
        path="/stores"
        element={
          <ProtectedRoute allowedRoles={[ROLES.NORMAL_USER]}>
            <StoreListing />
          </ProtectedRoute>
        }
      />

      {/* Store owner */}
      <Route
        path="/owner/dashboard"
        element={
          <ProtectedRoute allowedRoles={[ROLES.STORE_OWNER]}>
            <OwnerDashboard />
          </ProtectedRoute>
        }
      />
    </Route>

    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default App;
