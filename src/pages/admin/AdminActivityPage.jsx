import { Activity, Bell } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import PageHeader from "../../components/common/PageHeader.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import ActivityFeed from "../../components/dashboard/ActivityFeed.jsx";
import "./Admin.css";

export default function AdminActivityPage() {
  const { activity, notifications, dataLoading } = useWorkspace();

  return (
    <div className="admin-activity-page">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="Activity & notifications"
        description="Workflow activity recorded on requests and the notifications sent to your account."
      />
      <div className="page-grid-2">
        <section className="card panel">
          <div className="section-title">
            <div>
              <h2>
                <Activity size={15} /> Request activity
              </h2>
              <p>Recent workflow changes across all requests.</p>
            </div>
            <span className="asset-count">{activity.length} records</span>
          </div>
          {dataLoading && !activity.length ? (
            <LoadingState label="Loading activity…" />
          ) : (
            <ActivityFeed items={activity} />
          )}
        </section>
        <section className="card panel">
          <div className="section-title">
            <div>
              <h2>
                <Bell size={15} /> Your notifications
              </h2>
              <p>Notifications addressed to your signed-in account.</p>
            </div>
            <span className="asset-count">{notifications.length} total</span>
          </div>
          {notifications.length ? (
            <div className="admin-notification-list">
              {notifications.map((item) => (
                <article
                  className={`admin-notification ${item.isRead ? "" : "is-unread"}`}
                  key={item.id}
                >
                  <b>{item.title}</b>
                  <p>{item.detail}</p>
                  <small>{item.time}</small>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Bell}
              title="No notifications"
              description="Notifications about your account will appear here."
            />
          )}
        </section>
      </div>
    </div>
  );
}
