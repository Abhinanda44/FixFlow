import { useMemo, useState } from "react";
import { Wrench } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import PageHeader from "../../components/common/PageHeader.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import PriorityBadge from "../../components/common/PriorityBadge.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import "./Admin.css";

export default function AdminWorkOrdersPage() {
  const { workOrders, dataLoading } = useWorkspace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");

  const rows = useMemo(
    () =>
      workOrders.filter(
        (order) =>
          (status === "All statuses" || order.status === status) &&
          `${order.label || order.id} ${order.title} ${order.assignedTo || ""} ${order.requestId}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [workOrders, status, query],
  );

  return (
    <div className="admin-work-orders-page">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="Work orders"
        description="Every work order generated from an approved request."
      />
      <section className="card admin-table-card">
        <div className="admin-toolbar">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search work order, technician, or request…"
          />
          <select
            className="select"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filter work order status"
          >
            <option>All statuses</option>
            {[
              "Assigned",
              "Accepted",
              "In progress",
              "On hold",
              "Completed",
            ].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        {dataLoading && !workOrders.length ? (
          <LoadingState label="Loading work orders…" />
        ) : rows.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Work order</th>
                  <th>Request</th>
                  <th>Technician</th>
                  <th>Priority</th>
                  <th>Due</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <b>{order.label || order.id}</b>
                      <small className="muted" style={{ display: "block" }}>
                        {order.title}
                      </small>
                    </td>
                    <td>{order.requestId}</td>
                    <td>{order.assignedTo || "Unassigned"}</td>
                    <td>
                      <PriorityBadge priority={order.priority} />
                    </td>
                    <td>{order.due || "Not set"}</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Wrench}
            title="No work orders found"
            description={
              query || status !== "All statuses"
                ? "Try a different search or status filter."
                : "Work orders are created when a manager assigns an approved request."
            }
          />
        )}
      </section>
    </div>
  );
}
