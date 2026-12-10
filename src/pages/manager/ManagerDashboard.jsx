import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  UsersRound,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { isOverdue } from "../../utils/requestMetrics.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import StatCard from "../../components/common/StatCard.jsx";
import Button from "../../components/common/Button.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import NeedsAttentionPanel from "../../components/dashboard/NeedsAttentionPanel.jsx";
import ActivityFeed from "../../components/dashboard/ActivityFeed.jsx";
import "./ManagerDashboard.css";

const categoryMix = [
  { name: "Electrical", color: "#4c73df" },
  { name: "Plumbing", color: "#45aaa4" },
  { name: "HVAC", color: "#836be2" },
  { name: "IT / Network", color: "#e6a34e" },
  { name: "Furniture & other", color: "#a8b2c3" },
];

export default function ManagerDashboard() {
  const { requests, workOrders, technicians, activity } = useWorkspace();
  const open = requests.filter(
    (r) => !["Completed", "Rejected"].includes(r.status),
  );
  const overdue = workOrders.filter(isOverdue).length;
  const high = open.filter((r) =>
    ["High", "Urgent"].includes(r.priority),
  ).length;
  const completed = requests.filter((r) => r.status === "Completed").length;
  const total = requests.length;
  const categoryData = useMemo(
    () =>
      categoryMix.map((item) => ({
        ...item,
        value: requests.filter((r) =>
          r.category
            .toLowerCase()
            .includes(item.name.toLowerCase().split(" ")[0]),
        ).length,
      })),
    [requests],
  );

  return (
    <div className="manager-dashboard">
      <PageHeader
        eyebrow="FACILITIES OVERVIEW"
        title="Facilities overview"
        description="Here’s what’s happening across your facilities today."
        actions={
          <Button to="/manager/requests" icon={ClipboardList}>
            Review requests
          </Button>
        }
      />
      <div className="stats-grid manager-stats">
        <StatCard
          label="Total requests"
          value={total}
          icon={ClipboardList}
          tone="blue"
          footnote="Across all locations"
        />
        <StatCard
          label="Open requests"
          value={open.length}
          icon={CalendarClock}
          tone="teal"
          footnote="Awaiting action"
        />
        <StatCard
          label="High priority"
          value={high}
          icon={AlertTriangle}
          tone="amber"
          footnote="Needs timely attention"
        />
        <StatCard
          label="Overdue work"
          value={overdue}
          icon={CalendarClock}
          tone="red"
          footnote="Past target date"
        />
        <StatCard
          label="Completed requests"
          value={completed}
          icon={CheckCircle2}
          tone="teal"
          footnote="Resolved to date"
        />
      </div>
      <div className="manager-dashboard-grid">
        <div className="manager-main-stack">
          <section className="card panel attention-section">
            <div className="section-title">
              <div>
                <h2>Needs attention</h2>
                <p>Queues to help you decide what to do next.</p>
              </div>
              <Link className="inline-link" to="/manager/requests">
                Open request desk <ArrowRight size={13} />
              </Link>
            </div>
            <NeedsAttentionPanel requests={requests} workOrders={workOrders} />
          </section>
          <section className="card panel workload-section">
            <div className="section-title">
              <div>
                <h2>Technician workload</h2>
                <p>Active work orders by team member.</p>
              </div>
              <Link className="inline-link" to="/manager/technicians">
                Manage team <ArrowRight size={13} />
              </Link>
            </div>
            <div className="workload-list">
              {technicians.length ? (
                technicians.map((tech) => (
                  <div className="workload-row" key={tech.id}>
                    <span className="avatar sm">{tech.initials}</span>
                    <div className="workload-person">
                      <b>{tech.name}</b>
                      <small>{tech.skills[0]}</small>
                    </div>
                    <div className="workload-meter">
                      <span>
                        <i
                          style={{
                            width: `${tech.capacity ? Math.min(100, (tech.active / tech.capacity) * 100) : 0}%`,
                          }}
                        />
                      </span>
                      <small>
                        {tech.active}/{tech.capacity}
                      </small>
                    </div>
                    <span
                      className={`availability-dot ${tech.availability === "Available" ? "available" : ""}`}
                    >
                      {tech.availability}
                    </span>
                  </div>
                ))
              ) : (
                <EmptyState
                  icon={UsersRound}
                  title="No technicians yet"
                  description="Team workload will appear once technicians are connected."
                />
              )}
            </div>
          </section>
        </div>
        <aside className="manager-side-stack">
          <section className="card panel category-section">
            <div className="section-title">
              <div>
                <h2>Request categories</h2>
                <p>Current request mix</p>
              </div>
              <BarChart3 size={16} color="#8995a9" />
            </div>
            <div className="category-bars">
              {categoryData.map((item) => (
                <div className="category-bar-row" key={item.name}>
                  <div>
                    <span>{item.name}</span>
                    <b>{item.value}</b>
                  </div>
                  <span className="category-track">
                    <i
                      style={{
                        width: item.value
                          ? `${Math.min(100, item.value * 6 + 10)}%`
                          : "0%",
                        background: item.color,
                      }}
                    />
                  </span>
                </div>
              ))}
            </div>
            <Link className="inline-link category-link" to="/manager/reports">
              View analytics <ArrowRight size={13} />
            </Link>
          </section>
          <section className="card panel activity-section">
            <div className="section-title">
              <div>
                <h2>Recent activity</h2>
                <p>Latest team updates</p>
              </div>
            </div>
            <ActivityFeed items={activity} />
          </section>
        </aside>
      </div>
      <div className="manager-footer-note">
        <UsersRound size={14} /> Team status reflects live technician profiles
        and active work orders.{" "}
        <Link to="/manager/technicians">
          View team <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}
