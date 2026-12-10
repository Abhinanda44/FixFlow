import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock3,
  RotateCw,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import StatCard from "../../components/common/StatCard.jsx";
import RequestCard from "../../components/requests/RequestCard.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import "./RequesterDashboard.css";

const statusOrder = [
  "Awaiting review",
  "Approved",
  "Assigned",
  "Accepted",
  "In progress",
  "On hold",
  "Completed",
  "Rejected",
];

export default function RequesterDashboard() {
  const { requests, notifications, profileName, dataLoading, unreadCount } =
    useWorkspace();
  const count = (status) =>
    requests.filter((request) => request.status === status).length;
  const pending = count("Awaiting review");
  const active = count("In progress") + count("On hold");
  const done = count("Completed");
  const recent = requests.slice(0, 4);

  if (dataLoading && !requests.length) {
    return <LoadingState label="Loading your maintenance requests…" />;
  }

  return (
    <div className="requester-dashboard">
      <PageHeader
        eyebrow="REQUESTER WORKSPACE"
        title={profileName ? `Welcome, ${profileName}` : "Your maintenance requests"}
        description="Here’s an overview of the maintenance requests you’ve reported."
        actions={
          <Button to="/requester/new-request" icon={ClipboardList}>
            Report an issue
          </Button>
        }
      />
      <div className="stats-grid">
        <StatCard
          label="Total requests"
          value={requests.length}
          icon={ClipboardList}
          tone="blue"
          footnote="All time"
        />
        <StatCard
          label="Awaiting review"
          value={pending}
          icon={Clock3}
          tone="amber"
          footnote="Waiting on facilities"
        />
        <StatCard
          label="In progress"
          value={active}
          icon={RotateCw}
          tone="teal"
          footnote="Being worked on"
        />
        <StatCard
          label="Resolved"
          value={done}
          icon={CheckCircle2}
          tone="blue"
          footnote="Completed requests"
        />
      </div>
      <div className="requester-status-strip">
        {statusOrder.map((status) => (
          <span key={status}>
            {status} <b>{count(status)}</b>
          </span>
        ))}
      </div>
      <div className="page-grid-2 requester-dashboard-grid">
        <section className="card panel">
          <div className="section-title">
            <div>
              <h2>Recent requests</h2>
              <p>Keep an eye on what’s moving.</p>
            </div>
            <Link className="inline-link" to="/requester/requests">
              View all <ArrowRight size={13} />
            </Link>
          </div>
          {recent.length ? (
            recent.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))
          ) : (
            <EmptyState
              title="No requests yet"
              description="When you report an issue, updates will appear here."
              action={
                <Button to="/requester/new-request" size="sm">
                  Submit your first request
                </Button>
              }
            />
          )}
        </section>
        <aside className="stack">
          <section className="card panel quick-guide">
            <div className="section-title">
              <div>
                <h2>Your request journey</h2>
                <p>We’ll keep you informed along the way.</p>
              </div>
            </div>
            <div className="journey-step">
              <span className="journey-num done">
                <CheckCircle2 size={14} />
              </span>
              <div>
                <b>Tell us what needs attention</b>
                <small>Describe the issue and where it’s happening.</small>
              </div>
            </div>
            <div className="journey-step">
              <span className="journey-num">2</span>
              <div>
                <b>Facilities reviews your report</b>
                <small>They confirm the details and priority.</small>
              </div>
            </div>
            <div className="journey-step">
              <span className="journey-num">3</span>
              <div>
                <b>Follow the repair progress</b>
                <small>See updates through to resolution.</small>
              </div>
            </div>
          </section>
          <section className="card panel requester-updates">
            <div className="section-title">
              <h2>
                <Bell size={15} /> Recent updates
              </h2>
              <span className="update-count">{unreadCount} unread</span>
            </div>
            {notifications.length ? (
              <div className="requester-update-list">
                {notifications.slice(0, 4).map((item) => (
                  <div
                    className={`requester-update ${item.isRead ? "" : "is-unread"}`}
                    key={item.id}
                  >
                    <b>{item.title}</b>
                    <p>{item.detail}</p>
                    <small>{item.time}</small>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Bell}
                title="No recent updates"
                description="Updates about your requests will appear here."
              />
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
