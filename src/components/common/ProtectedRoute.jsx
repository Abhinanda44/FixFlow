import { Navigate, useLocation } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { roleHome, roles } from "../../utils/statusHelpers.js";
import LoadingState from "./LoadingState.jsx";

function AuthLoading() {
  return (
    <main className="not-found">
      <LoadingState label="Checking your session…" />
    </main>
  );
}

function safeRedirectTarget(from, role) {
  if (!from || !role) return roleHome[role];
  const base = roleHome[role]?.split("/")[1];
  if (!base) return roleHome[role];
  return from === `/${base}` || from.startsWith(`/${base}/`)
    ? from
    : roleHome[role];
}

export default function ProtectedRoute({ requiredRole, children }) {
  const { status, role, authError } = useWorkspace();
  const location = useLocation();

  if (status === "loading") return <AuthLoading />;

  if (!role || !roles.includes(role)) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search,
          reason: authError || "",
        }}
      />
    );
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to={safeRedirectTarget(location.pathname, role)} replace />;
  }

  return children;
}

export function PublicOnlyRoute({ children }) {
  const { status, role, authError } = useWorkspace();
  const location = useLocation();

  if (status === "loading") return <AuthLoading />;

  if (role && roles.includes(role)) {
    return (
      <Navigate
        to={safeRedirectTarget(location.state?.from, role)}
        replace
      />
    );
  }

  if (authError && location.pathname !== "/login") {
    return <Navigate to="/login" replace />;
  }

  return children;
}
