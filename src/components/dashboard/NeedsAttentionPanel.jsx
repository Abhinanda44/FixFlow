import {
  AlertTriangle,
  ArrowRight,
  Clock3,
  Copy,
  UserRoundX,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./NeedsAttentionPanel.css";
export default function NeedsAttentionPanel({
  requests = [],
  workOrders = [],
}) {
  const unassigned = requests.filter(
    (r) => !r.assignedTo && !["Completed", "Rejected"].includes(r.status),
  );
  const high = requests.filter(
    (r) =>
      ["High", "Urgent"].includes(r.priority) &&
      !["Completed", "Rejected"].includes(r.status),
  );
  const overdue = workOrders.filter(
    (w) =>
      w.due &&
      new Date(`${w.due}T23:59:59`) < new Date() &&
      w.status !== "Completed",
  );
  const review = requests.filter((r) => r.status === "Awaiting review");
  const repeated = requests.filter((r, i, a) =>
    a.some(
      (x, j) =>
        j !== i && x.building === r.building && x.category === r.category,
    ),
  );
  const rows = [
    [
      "Unassigned requests",
      unassigned,
      UserRoundX,
      "Review and assign",
      "/manager/requests",
      "blue",
    ],
    [
      "High-priority items",
      high,
      AlertTriangle,
      "View priorities",
      "/manager/requests",
      "red",
    ],
    [
      "Overdue work orders",
      overdue,
      Clock3,
      "Check schedule",
      "/manager/requests",
      "amber",
    ],
    [
      "Awaiting manager review",
      review,
      Clock3,
      "Review requests",
      "/manager/requests",
      "violet",
    ],
    [
      "Possible repeated issues",
      repeated,
      Copy,
      "Compare requests",
      "/manager/requests",
      "teal",
    ],
  ];
  return (
    <div className="attention-panel card">
      {rows.map(([label, items, Icon, action, to, tone]) => (
        <div className="attention-row" key={label}>
          <span className={`attention-icon attention-${tone}`}>
            <Icon size={15} />
          </span>
          <div className="attention-copy">
            <b>{label}</b>
            <small>
              {items.length
                ? `${items.length} item${items.length === 1 ? "" : "s"} need a look`
                : "All clear for now"}
            </small>
          </div>
          <strong className={items.length ? "attention-count has-items" : ""}>
            {items.length}
          </strong>
          <Link className="attention-action" to={to} aria-label={action}>
            <ArrowRight size={15} />
          </Link>
        </div>
      ))}
    </div>
  );
}
