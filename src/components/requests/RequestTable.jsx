import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import { formatDate } from "../../utils/formatDate.js";
import { requestLocation } from "../../utils/statusHelpers.js";
import StatusBadge from "../common/StatusBadge.jsx";
import PriorityBadge from "../common/PriorityBadge.jsx";
import EmptyState from "../common/EmptyState.jsx";
import "./RequestTable.css";
export default function RequestTable({
  requests = [],
  base = "/requester/requests",
  onSelect,
  manager = false,
}) {
  if (!requests.length)
    return (
      <EmptyState
        title="No matching requests"
        description="Try adjusting the filters or search terms."
      />
    );
  return (
    <div className="table-wrap request-table-wrap">
      <table className="request-table">
        <thead>
          <tr>
            <th>Request</th>
            {manager && <th>Requester</th>}
            <th>Location</th>
            <th>Submitted</th>
            <th>Priority</th>
            <th>Status</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr
              key={request.id}
              className={onSelect ? "clickable-row" : ""}
              onClick={() => onSelect?.(request)}
            >
              <td>
                <span className="request-table-title">{request.title}</span>
                <small>
                  {request.id} · {request.category}
                </small>
              </td>
              {manager && <td>{request.requester}</td>}
              <td>
                <span className="table-location">
                  <MapPin size={12} />
                  {requestLocation(request)}
                </span>
              </td>
              <td>
                {formatDate(request.submitted, {
                  month: "short",
                  day: "numeric",
                })}
              </td>
              <td>
                <PriorityBadge priority={request.priority} />
              </td>
              <td>
                <StatusBadge status={request.status} />
              </td>
              <td>
                {onSelect ? (
                  <button
                    className="row-action"
                    aria-label={`Review ${request.id}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelect(request);
                    }}
                  >
                    <ArrowUpRight size={15} />
                  </button>
                ) : (
                  <Link
                    className="row-action"
                    to={`${base}/${request.id}`}
                    aria-label={`View ${request.id}`}
                  >
                    <ArrowUpRight size={15} />
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
