import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import { formatDate } from "../../utils/formatDate.js";
import { requestLocation } from "../../utils/statusHelpers.js";
import StatusBadge from "../common/StatusBadge.jsx";
import PriorityBadge from "../common/PriorityBadge.jsx";
import "./RequestCard.css";
export default function RequestCard({ request, base = "/requester/requests" }) {
  return (
    <Link className="request-card" to={`${base}/${request.id}`}>
      <span className="request-card-mark">
        <ArrowUpRight size={15} />
      </span>
      <div className="request-card-main">
        <div className="request-card-title">{request.title}</div>
        <div className="request-card-meta">
          <span>
            <MapPin size={12} />
            {requestLocation(request)}
          </span>
          <span>
            {formatDate(request.submitted, { month: "short", day: "numeric" })}
          </span>
        </div>
      </div>
      <div className="request-card-state">
        <PriorityBadge priority={request.priority} />
        <StatusBadge status={request.status} />
      </div>
    </Link>
  );
}
