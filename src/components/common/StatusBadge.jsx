import { statusTone } from "../../utils/statusHelpers.js";
import "./StatusBadge.css";
export default function StatusBadge({ status, tone }) {
  return (
    <span className={`status-badge tone-${tone || statusTone(status)}`}>
      <i aria-hidden="true" />
      {status}
    </span>
  );
}
