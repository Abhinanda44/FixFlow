import { priorityTone } from "../../utils/statusHelpers.js";
import "./PriorityBadge.css";
export default function PriorityBadge({ priority = "Normal" }) {
  return (
    <span className={`priority-badge priority-${priorityTone(priority)}`}>
      <span>{priority === "Urgent" ? "!" : "•"}</span>
      {priority}
    </span>
  );
}
