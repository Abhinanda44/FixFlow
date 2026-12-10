import { Navigate, Route, Routes } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout.jsx";
import RequesterLayout from "../layouts/RequesterLayout.jsx";
import ManagerLayout from "../layouts/ManagerLayout.jsx";
import TechnicianLayout from "../layouts/TechnicianLayout.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";
import ProtectedRoute, {
  PublicOnlyRoute,
} from "../components/common/ProtectedRoute.jsx";
import LandingPage from "../pages/public/LandingPage.jsx";
import LoginPage from "../pages/public/LoginPage.jsx";
import SignupPage from "../pages/public/SignupPage.jsx";
import ResetPasswordPage from "../pages/public/ResetPasswordPage.jsx";
import RequesterDashboard from "../pages/requester/RequesterDashboard.jsx";
import SubmitComplaintPage from "../pages/requester/SubmitComplaintPage.jsx";
import MyRequestsPage from "../pages/requester/MyRequestsPage.jsx";
import RequestDetailsPage from "../pages/requester/RequestDetailsPage.jsx";
import ManagerDashboard from "../pages/manager/ManagerDashboard.jsx";
import RequestReviewPage from "../pages/manager/RequestReviewPage.jsx";
import TechnicianManagementPage from "../pages/manager/TechnicianManagementPage.jsx";
import LocationsAssetsPage from "../pages/manager/LocationsAssetsPage.jsx";
import ReportsPage from "../pages/manager/ReportsPage.jsx";
import TechnicianDashboard from "../pages/technician/TechnicianDashboard.jsx";
import WorkOrderDetailsPage from "../pages/technician/WorkOrderDetailsPage.jsx";
import AdminDashboard from "../pages/admin/AdminDashboard.jsx";
import AdminUsersPage from "../pages/admin/AdminUsersPage.jsx";
import AdminRequestsPage from "../pages/admin/AdminRequestsPage.jsx";
import AdminWorkOrdersPage from "../pages/admin/AdminWorkOrdersPage.jsx";
import AdminTechniciansPage from "../pages/admin/AdminTechniciansPage.jsx";
import AdminActivityPage from "../pages/admin/AdminActivityPage.jsx";
import NotFoundPage from "../pages/public/NotFoundPage.jsx";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <LoginPage />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicOnlyRoute>
              <SignupPage />
            </PublicOnlyRoute>
          }
        />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      <Route
        path="/requester"
        element={
          <ProtectedRoute requiredRole="requester">
            <RequesterLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<RequesterDashboard />} />
        <Route path="new-request" element={<SubmitComplaintPage />} />
        <Route path="requests" element={<MyRequestsPage />} />
        <Route path="requests/:id" element={<RequestDetailsPage />} />
      </Route>
      <Route
        path="/manager"
        element={
          <ProtectedRoute requiredRole="manager">
            <ManagerLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ManagerDashboard />} />
        <Route path="requests" element={<RequestReviewPage />} />
        <Route path="technicians" element={<TechnicianManagementPage />} />
        <Route path="locations" element={<LocationsAssetsPage />} />
        <Route path="reports" element={<ReportsPage />} />
      </Route>
      <Route
        path="/technician"
        element={
          <ProtectedRoute requiredRole="technician">
            <TechnicianLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<TechnicianDashboard />} />
        <Route path="work-orders/:id" element={<WorkOrderDetailsPage />} />
      </Route>
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="requests" element={<AdminRequestsPage />} />
        <Route path="work-orders" element={<AdminWorkOrdersPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="technicians" element={<AdminTechniciansPage />} />
        <Route path="locations" element={<LocationsAssetsPage readOnly />} />
        <Route path="activity" element={<AdminActivityPage />} />
        <Route path="reports" element={<ReportsPage />} />
      </Route>
    </Routes>
  );
}
