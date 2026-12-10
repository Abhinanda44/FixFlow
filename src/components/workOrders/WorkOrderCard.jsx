import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, MapPin, Wrench } from "lucide-react";
import StatusBadge from "../common/StatusBadge.jsx";
import PriorityBadge from "../common/PriorityBadge.jsx";
import "./WorkOrderCard.css";
export default function WorkOrderCard({ order, to }) {
  const link = to || `/technician/work-orders/${order.id}`;
  return (
    <Link to={link} className="work-order-card">
      <div className="wo-card-top">
        <span className="wo-icon">
          <Wrench size={16} />
        </span>
        <StatusBadge status={order.status} />
      </div>
      <h3>{order.title}</h3>
      <div className="wo-meta">
        <span>
          <MapPin size={12} />
          {order.location}
        </span>
        <span>
          <CalendarDays size={12} />
          Due {order.due}
        </span>
      </div>
      <div className="wo-card-foot">
        <PriorityBadge priority={order.priority} />
        <span className="wo-assignee">
          {order.assignedTo || "Unassigned"} <ArrowRight size={13} />
        </span>
      </div>
    </Link>
  );
}
