import {
  Activity as ActivityIcon,
  ArrowRight,
  Building2,
  ClipboardList,
  ShieldCheck,
  UserRound,
  Users,
  Wrench,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { roleLabel } from "../../utils/statusHelpers.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import StatCard from "../../components/common/StatCard.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import PriorityBadge from "../../components/common/PriorityBadge.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import ActivityFeed from "../../components/dashboard/ActivityFeed.jsx";
import "./Admin.css";

const roleOrder = ["admin", "manager", "technician", "requester"];

export default function AdminDashboard() {
  const {
    requests,
    workOrders,
    technicians,
    buildings,
    rooms,
    assets,
    profiles,
    activity,
    dataLoading,
  } = useWorkspace();

  if (dataLoading && !requests.length && !profiles.length) {
    return <LoadingState label="Loading the administration workspace…" />;
  }

  const openRequests = requests.filter(
    (request) => !["Completed", "Rejected"].includes(request.status),
  ).length;
  const activeOrders = workOrders.filter(
    (order) => !["Completed"].includes(order.status),
  ).length;
  const recent = requests.slice(0, 5);
  const roleCounts = roleOrder.map((role) => ({
    role,
    count: profiles.filter(
      (profile) => String(profile.role || "").toLowerCase() === role,
    ).length,
  }));

  return (
    <div className="admin-dashboard">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="System overview"
        description="A complete view of users, requests, work orders, and facilities data."
      />
      <div className="stats-grid">
        <StatCard
          label="Total requests"
          value={requests.length}
          icon={ClipboardList}
          tone="blue"
          footnote="All maintenance requests"
        />
        <StatCard
          label="Open requests"
          value={openRequests}
          icon={ActivityIcon}
          tone="amber"
          footnote="Not yet completed"
        />
        <StatCard
          label="Work orders"
          value={workOrders.length}
          icon={Wrench}
          tone="teal"
          footnote={`${activeOrders} still active`}
        />
        <StatCard
          label="User profiles"
          value={profiles.length}
          icon={Users}
          tone="blue"
          footnote={`${technicians.length} technicians`}
        />
        <StatCard
          label="Buildings"
          value={buildings.length}
          icon={Building2}
          tone="teal"
          footnote={`${rooms.length} rooms · ${assets.length} assets`}
        />
      </div>
      <div className="admin-dashboard-grid">
        <div className="stack">
          <section className="card panel">
            <div className="section-title">
              <div>
                <h2>Recent requests</h2>
                <p>Latest maintenance reports across the system.</p>
              </div>
              <Link className="inline-link" to="/admin/requests">
                All requests <ArrowRight size={13} />
              </Link>
            </div>
            {recent.length ? (
              <div className="admin-mini-list">
                {recent.map((request) => (
                  <Link
                    className="admin-mini-row"
                    key={request.rawId || request.id}
                    to={`/admin/requests?q=${encodeURIComponent(request.requestNumber || request.id)}`}
                  >
                    <div className="admin-mini-copy">
                      <b>{request.title}</b>
                      <small>
                        {request.requester} · {request.building || "No building"}
                        {request.room ? ` · ${request.room}` : ""}
                      </small>
                    </div>
                    <PriorityBadge priority={request.priority} />
                    <StatusBadge status={request.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                title="No requests yet"
                description="Requests submitted by users will appear here."
              />
            )}
          </section>
          <section className="card panel">
            <div className="section-title">
              <div>
                <h2>Recent activity</h2>
                <p>Latest workflow changes recorded across requests.</p>
              </div>
              <Link className="inline-link" to="/admin/activity">
                View activity <ArrowRight size={13} />
              </Link>
            </div>
            <ActivityFeed items={activity} />
          </section>
        </div>
        <aside className="stack">
          <section className="card panel">
            <div className="section-title">
              <div>
                <h2>Users by role</h2>
                <p>Profiles currently in the system.</p>
              </div>
              <UserRound size={16} color="#8995a9" />
            </div>
            {profiles.length ? (
              <div className="admin-mini-list">
                {roleCounts.map((item) => (
                  <Link
                    className="admin-mini-row"
                    key={item.role}
                    to="/admin/users"
                  >
                    <span className={`admin-role ${item.role}`}>
                      {roleLabel[item.role]}
                    </span>
                    <div className="admin-mini-copy">
                      <b>{item.count} profile{item.count === 1 ? "" : "s"}</b>
                    </div>
                    <ArrowRight size={14} />
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Users}
                title="No profiles loaded"
                description="User profiles will appear once accounts exist."
              />
            )}
          </section>
          <section className="card panel">
            <div className="section-title">
              <div>
                <h2>Administration</h2>
                <p>Jump to a management area.</p>
              </div>
              <ShieldCheck size={16} color="#8995a9" />
            </div>
            <div className="admin-quick-grid">
              <Link className="admin-quick" to="/admin/users">
                <span>
                  <Users size={15} />
                </span>
                Users & roles
              </Link>
              <Link className="admin-quick" to="/admin/technicians">
                <span>
                  <ShieldCheck size={15} />
                </span>
                Technicians
              </Link>
              <Link className="admin-quick" to="/admin/work-orders">
                <span>
                  <Wrench size={15} />
                </span>
                Work orders
              </Link>
              <Link className="admin-quick" to="/admin/locations">
                <span>
                  <Building2 size={15} />
                </span>
                Locations & assets
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
