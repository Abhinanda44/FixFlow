import { Activity, Check, ClipboardCheck, Wrench } from "lucide-react";
import EmptyState from "../common/EmptyState.jsx";
import "./ActivityFeed.css";
const icons = {
  work: Wrench,
  approval: ClipboardCheck,
  complete: Check,
  update: Wrench,
};
export default function ActivityFeed({ items = [] }) {
  if (!items.length) {
    return (
      <EmptyState
        icon={Activity}
        title="No recent activity"
        description="Team updates will appear here as work moves forward."
      />
    );
  }
  return (
    <div className="activity-feed">
      {items.map((item) => {
        const Icon = icons[item.kind] || Wrench;
        return (
          <div className="activity-item" key={item.id}>
            <span className="avatar sm">{item.initials}</span>
            <span className="activity-marker">
              <Icon size={11} />
            </span>
            <div className="activity-copy">
              <p>
                <b>{item.name}</b> {item.action} <strong>{item.target}</strong>
              </p>
              <time>{item.time}</time>
            </div>
          </div>
        );
      })}
    </div>
  );
}
