import { useMemo, useState } from "react";
import { Info, Search, ShieldCheck, Users } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { formatDate } from "../../utils/formatDate.js";
import { initials, roleLabel, roles } from "../../utils/statusHelpers.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import "./Admin.css";

export default function AdminUsersPage() {
  const { profiles, dataLoading } = useWorkspace();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("All roles");

  const rows = useMemo(
    () =>
      profiles
        .map((profile) => ({
          ...profile,
          role: String(profile.role || "").toLowerCase(),
        }))
        .filter(
          (profile) =>
            (role === "All roles" || profile.role === role) &&
            `${profile.full_name || ""} ${profile.email || ""} ${profile.phone || ""}`
              .toLowerCase()
              .includes(query.toLowerCase()),
        ),
    [profiles, role, query],
  );

  return (
    <div className="admin-users-page">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="Users & roles"
        description="Every FixFlow profile and the role that controls its workspace access."
      />
      <div className="admin-note">
        <Info size={15} />
        Roles come from <code>public.profiles.role</code> and are enforced by
        database policies. New accounts receive a profile from the database
        trigger; staff roles are provisioned by an administrator in Supabase.
      </div>
      <section className="card admin-table-card">
        <div className="admin-toolbar">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search name, email, or phone…"
          />
          <select
            className="select"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            aria-label="Filter role"
          >
            <option>All roles</option>
            {roles.map((item) => (
              <option key={item} value={item}>
                {roleLabel[item]}
              </option>
            ))}
          </select>
        </div>
        {dataLoading && !profiles.length ? (
          <LoadingState label="Loading user profiles…" />
        ) : rows.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Joined</th>
                  <th>User ID</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((profile) => (
                  <tr key={profile.id}>
                    <td>
                      <div className="admin-user-cell">
                        <span className="avatar sm">
                          {initials(profile.full_name || profile.email || "")}
                        </span>
                        <div>
                          <b>{profile.full_name || "Name not set"}</b>
                          <small>{profile.email || "Email not set"}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`admin-role ${profile.role}`}>
                        {roleLabel[profile.role] || profile.role || "Unknown"}
                      </span>
                    </td>
                    <td>{profile.phone || "—"}</td>
                    <td>
                      {profile.created_at
                        ? formatDate(profile.created_at, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                    <td>
                      <small className="muted">{profile.id}</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={query || role !== "All roles" ? Search : Users}
            title={
              query || role !== "All roles"
                ? "No matching users"
                : "No user profiles yet"
            }
            description={
              query || role !== "All roles"
                ? "Try a different search or role filter."
                : "Profiles are created automatically when users sign up."
            }
          />
        )}
      </section>
      <section className="admin-note" style={{ marginTop: 18 }}>
        <ShieldCheck size={15} />
        To change a person&apos;s role, update their profile in Supabase. The
        frontend never derives a role from an email address or local state.
      </section>
    </div>
  );
}
