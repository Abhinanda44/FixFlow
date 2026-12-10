import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Wrench,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import PageHeader from "../../components/common/PageHeader.jsx";
import StatCard from "../../components/common/StatCard.jsx";
import WorkOrderCard from "../../components/workOrders/WorkOrderCard.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import "./TechnicianDashboard.css";

export default function TechnicianDashboard() {
  const { workOrders, dataLoading, technician } = useWorkspace();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [filter, setFilter] = useState("My work");
  useEffect(() => setQuery(searchParams.get("q") || ""), [searchParams]);
  const own = workOrders.filter((w) =>
    `${w.title} ${w.location} ${w.requestId}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const visible = useMemo(
    () =>
      own.filter(
        (w) =>
          filter === "My work" ||
          filter === "All statuses" ||
          w.status === filter,
      ),
    [own, filter],
  );
  const newCount = own.filter((w) =>
    ["Assigned", "New"].includes(w.status),
  ).length;
  const active = own.filter((w) => w.status === "In progress").length;
  const done = own.filter((w) => w.status === "Completed").length;
  const urgent = own.filter(
    (w) => ["High", "Urgent"].includes(w.priority) && w.status !== "Completed",
  );
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  if (dataLoading && !workOrders.length) {
    return <LoadingState label="Loading your work orders…" />;
  }

  const capacity = technician?.capacity || 0;
  const loadPercent = capacity
    ? Math.min(100, (active / capacity) * 100)
    : 0;

  return (
    <div className="technician-dashboard">
      <PageHeader
        eyebrow="MY WORKSPACE"
        title="My work"
        description="Your assigned work, organized so you can focus on the next repair."
        actions={
          <span className="tech-day-chip">
            <CalendarDays size={14} />
            {today}
          </span>
        }
      />
      <div className="stats-grid technician-stats">
        <StatCard
          label="Assigned to me"
          value={own.length}
          icon={Wrench}
          tone="blue"
          footnote="Active & completed"
        />
        <StatCard
          label="New assignments"
          value={newCount}
          icon={Clock3}
          tone="amber"
          footnote="Ready to accept"
        />
        <StatCard
          label="In progress"
          value={active}
          icon={Wrench}
          tone="teal"
          footnote="Currently underway"
        />
        <StatCard
          label="Completed"
          value={done}
          icon={CheckCircle2}
          tone="blue"
          footnote="Resolved work orders"
        />
      </div>
      <div className="technician-dash-layout">
        <div className="tech-work-main">
          <section className="card tech-work-panel">
            <div className="tech-work-heading">
              <div>
                <h2>My work orders</h2>
                <p>Your active assignments and recent completions.</p>
              </div>
              <div className="tech-tabs" role="tablist">
                {["My work", "Assigned", "In progress", "Completed"].map(
                  (item) => (
                    <button
                      className={filter === item ? "active" : ""}
                      key={item}
                      onClick={() =>
                        setFilter(item === "My work" ? "My work" : item)
                      }
                    >
                      {item}
                    </button>
                  ),
                )}
              </div>
            </div>
            {visible.length ? (
              <div className="work-order-grid">
                {visible.map((order) => (
                  <WorkOrderCard key={order.id} order={order} />
                ))}
              </div>
            ) : (
              <EmptyState
                title={
                  filter === "Completed"
                    ? "No completed work orders"
                    : "You’re all caught up"
                }
                description="New assignments will appear here when facilities routes work to you."
              />
            )}
          </section>
        </div>
        <aside className="tech-side-stack">
          <section className="card tech-priority-card">
            <div className="priority-card-head">
              <span>
                <AlertTriangle size={15} />
              </span>
              <div>
                <b>Priority focus</b>
                <small>High-priority tasks</small>
              </div>
              <strong>{urgent.length}</strong>
            </div>
            {urgent.length ? (
              urgent.slice(0, 3).map((order) => (
                <a
                  href={`/technician/work-orders/${order.id}`}
                  className="priority-task"
                  key={order.id}
                >
                  <span className="priority-task-dot" />
                  <div>
                    <b>{order.title}</b>
                    <small>{order.location}</small>
                  </div>
                  <span>{order.due}</span>
                </a>
              ))
            ) : (
              <p className="no-priority">
                No high-priority work is assigned right now.
              </p>
            )}
          </section>
          <section className="card panel tech-load-card">
            <div className="section-title">
              <div>
                <h2>My workload</h2>
                <p>Active capacity snapshot</p>
              </div>
            </div>
            <div className="tech-load-number">
              <b>{active}</b>
              <span>active work orders</span>
            </div>
            <div className="tech-load-bar">
              <i style={{ width: `${loadPercent}%` }} />
            </div>
            <div className="tech-load-foot">
              <span>Current work orders</span>
              <b>
                {active}
                {capacity ? ` / ${capacity}` : ""}
              </b>
            </div>
          </section>
          <div className="tech-safety-note">
            <span>
              <CheckCircle2 size={14} />
            </span>
            <p>
              Before starting, review the work instructions and follow your
              site’s safety procedures.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
