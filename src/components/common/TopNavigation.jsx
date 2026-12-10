import { useState } from "react";
import { Bell, ChevronDown, LogOut, Menu, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { roleLabel } from "../../utils/statusHelpers.js";
import "./TopNavigation.css";

export default function TopNavigation({ onMenu, role }) {
  const {
    notifications,
    unreadCount,
    profileName,
    profileInitials,
    markAllNotificationsRead,
    signOut,
    notify,
  } = useWorkspace();
  const [panel, setPanel] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();
  const roleName = roleLabel[role] || "Workspace";

  const submitSearch = (event) => {
    event.preventDefault();
    const term = searchTerm.trim();
    if (!term) return;
    const destination =
      {
        admin: "/admin/requests",
        manager: "/manager/requests",
        requester: "/requester/requests",
        technician: "/technician/dashboard",
      }[role] || "/login";
    navigate(`${destination}?q=${encodeURIComponent(term)}`);
    setSearchTerm("");
  };

  const logout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
      navigate("/login", { replace: true });
    } catch (error) {
      notify(error.message || "Sign out failed.", "error");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <header className="top-navigation">
      <button
        className="mobile-menu icon-button"
        onClick={onMenu}
        aria-label="Open navigation"
      >
        <Menu size={19} />
      </button>
      <div className="top-crumb">
        <span>Facilities workspace</span>
        <b>/</b>
        <strong>{roleName}</strong>
      </div>
      <div className="top-actions">
        <form className="top-search" onSubmit={submitSearch} role="search">
          <Search size={15} />
          <input
            aria-label="Search workspace"
            placeholder="Search requests, locations…"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <button
            className="top-search-submit"
            type="submit"
            aria-label="Search workspace"
          >
            Go
          </button>
        </form>
        <div className="top-pop-wrap">
          <button
            className={`top-icon ${panel === "notifications" ? "is-open" : ""}`}
            aria-label={`${unreadCount} unread notifications`}
            onClick={() =>
              setPanel(panel === "notifications" ? "" : "notifications")
            }
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="top-icon-dot" aria-hidden="true" />
            )}
          </button>
          {panel === "notifications" && (
            <div className="top-pop notification-pop">
              <div className="pop-heading">
                <b>Notifications</b>
                <span>{unreadCount} unread</span>
              </div>
              {notifications.length ? (
                notifications.slice(0, 6).map((item) => (
                  <div
                    className={`notification-item ${item.isRead ? "" : "is-unread"}`}
                    key={item.id}
                  >
                    <span className="notification-mark">
                      <Bell size={13} />
                    </span>
                    <div>
                      <b>{item.title}</b>
                      <small>{item.detail}</small>
                      <em>{item.time}</em>
                    </div>
                  </div>
                ))
              ) : (
                <p className="muted small notification-empty">
                  No notifications yet. Request updates will appear here.
                </p>
              )}
              {unreadCount > 0 && (
                <button
                  className="pop-footer"
                  onClick={() => markAllNotificationsRead()}
                >
                  Mark all as read
                </button>
              )}
              <button className="pop-footer" onClick={() => setPanel("")}>
                Close notifications
              </button>
            </div>
          )}
        </div>
        <div className="top-pop-wrap">
          <button
            className="profile-trigger"
            onClick={() => setPanel(panel === "profile" ? "" : "profile")}
            aria-expanded={panel === "profile"}
          >
            <span className="avatar">{profileInitials}</span>
            <span className="profile-copy">
              <b>{profileName || "FixFlow workspace"}</b>
              <small>{roleName}</small>
            </span>
            <ChevronDown size={14} />
          </button>
          {panel === "profile" && (
            <div className="top-pop profile-pop">
              <div className="profile-pop-head">
                <span className="avatar">{profileInitials}</span>
                <div>
                  <b>{profileName || "FixFlow workspace"}</b>
                  <small>{roleName}</small>
                </div>
              </div>
              <button
                type="button"
                className="profile-signout"
                onClick={logout}
                disabled={signingOut}
              >
                <LogOut size={14} />
                {signingOut ? "Signing out…" : "Sign out"}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
