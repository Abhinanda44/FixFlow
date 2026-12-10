import { Inbox } from "lucide-react";
import "./EmptyState.css";
export default function EmptyState({
  title = "Nothing here yet",
  description = "Try adjusting your filters or check back later.",
  action,
  icon: Icon = Inbox,
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">
        <Icon size={21} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
