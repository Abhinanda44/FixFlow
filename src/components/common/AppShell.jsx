import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import Sidebar from "./Sidebar.jsx";
import TopNavigation from "./TopNavigation.jsx";
import "./AppShell.css";

export default function AppShell({ role, children }) {
  const [open, setOpen] = useState(false);
  const { dataError } = useWorkspace();

  return (
    <div className={`workspace role-${role}`}>
      <Sidebar role={role} open={open} onClose={() => setOpen(false)} />
      <div className="workspace-main">
        {dataError && (
          <div className="workspace-data-error" role="alert">
            {dataError}
          </div>
        )}
        <TopNavigation role={role} onMenu={() => setOpen(true)} />
        <main className="app-content page-enter">{children || <Outlet />}</main>
      </div>
    </div>
  );
}
