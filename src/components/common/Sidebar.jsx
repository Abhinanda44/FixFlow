import { NavLink, Link } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Building2,
  ClipboardList,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
  Wrench,
  X,
} from "lucide-react";
import "./Sidebar.css";
const menus = {
  requester: [
    [
      "Workspace",
      [
        ["Dashboard", "/requester/dashboard", LayoutDashboard],
        ["My requests", "/requester/requests", ClipboardList],
        ["New request", "/requester/new-request", Wrench],
      ],
    ],
  ],
  manager: [
    [
      "Overview",
      [
        ["Dashboard", "/manager/dashboard", LayoutDashboard],
        ["Request review", "/manager/requests", ClipboardList],
      ],
    ],
    [
      "Manage",
      [
        ["Technicians", "/manager/technicians", Users],
        ["Locations & assets", "/manager/locations", Building2],
        ["Reports", "/manager/reports", BarChart3],
      ],
    ],
  ],
  technician: [
    ["My work", [["Dashboard", "/technician/dashboard", LayoutDashboard]]],
  ],
  admin: [
    [
      "Overview",
      [
        ["Dashboard", "/admin/dashboard", LayoutDashboard],
        ["Requests", "/admin/requests", ClipboardList],
        ["Work orders", "/admin/work-orders", Wrench],
      ],
    ],
    [
      "Manage",
      [
        ["Users & roles", "/admin/users", Users],
        ["Technicians", "/admin/technicians", ShieldCheck],
        ["Locations & assets", "/admin/locations", Building2],
        ["Activity", "/admin/activity", Activity],
        ["Reports", "/admin/reports", BarChart3],
      ],
    ],
  ],
};
export default function Sidebar({ role = "requester", open, onClose }) {
  return (
    <>
      <div
        className={`sidebar-scrim ${open ? "show" : ""}`}
        onClick={onClose}
      />
      <aside className={`app-sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Link to="/" className="brand-lockup">
            <span className="brand-symbol">
              <Activity size={19} />
            </span>
            <span>
              fix<span>flow</span>
            </span>
          </Link>
          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>
        <div className="workspace-picker">
          <span className="workspace-dot" />
          Facilities workspace<small>Maintenance management</small>
        </div>
        <nav className="sidebar-menu" aria-label="Main navigation">
          {menus[role].map(([group, items]) => (
            <div className="nav-group" key={group}>
              <div className="nav-label">{group}</div>
              {items.map(([label, to, Icon]) => (
                <NavLink
                  end={to.endsWith("dashboard")}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? "active" : ""}`
                  }
                  key={to}
                  to={to}
                  onClick={onClose}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span className="help-icon">
              <Wrench size={15} />
            </span>
            <div>
              <b>Need a hand?</b>
              <small>Visit the help center</small>
            </div>
          </div>
          <div className="sidebar-settings">
            <Settings size={16} />
            Workspace settings
          </div>
          <div className="sidebar-version">
            FixFlow <span>v1.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}
