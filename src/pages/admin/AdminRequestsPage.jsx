import { useEffect, useMemo, useState } from "react";
import { ClipboardList, Info, MapPin } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { requestLocation } from "../../utils/statusHelpers.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import RequestTable from "../../components/requests/RequestTable.jsx";
import RequestTimeline from "../../components/requests/RequestTimeline.jsx";
import Modal from "../../components/common/Modal.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import PriorityBadge from "../../components/common/PriorityBadge.jsx";
import "../manager/RequestReviewPage.css";
import "./Admin.css";

const categories = [
  "Electrical",
  "Plumbing",
  "HVAC / Air Conditioning",
  "Furniture",
  "IT / Network",
  "Cleaning",
  "Safety",
  "Other",
];

export default function AdminRequestsPage() {
  const { requests, dataLoading } = useWorkspace();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [status, setStatus] = useState("All statuses");
  const [priority, setPriority] = useState("All priorities");
  const [category, setCategory] = useState("All categories");
  const [selected, setSelected] = useState(null);

  useEffect(() => setQuery(searchParams.get("q") || ""), [searchParams]);

  const filtered = useMemo(
    () =>
      requests.filter(
        (request) =>
          (status === "All statuses" || request.status === status) &&
          (priority === "All priorities" ||
            request.priority === priority) &&
          (category === "All categories" || request.category === category) &&
          `${request.id} ${request.requestNumber || ""} ${request.title} ${request.building} ${request.requester}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [requests, status, priority, category, query],
  );

  return (
    <div className="admin-requests-page">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="All maintenance requests"
        description="Every request in the system, with the people and locations involved."
      />
      <div className="admin-note">
        <Info size={15} />
        Administrators have a read-only view here. Workflow decisions such as
        approval and assignment are handled through the manager request desk so
        database transitions stay consistent.
      </div>
      <section className="card admin-table-card">
        <div className="admin-toolbar">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search title, requester, location…"
          />
          <select
            className="select"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filter status"
          >
            <option>All statuses</option>
            {[
              "Awaiting review",
              "Approved",
              "Assigned",
              "Accepted",
              "In progress",
              "On hold",
              "Completed",
              "Rejected",
            ].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select
            className="select"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            aria-label="Filter priority"
          >
            <option>All priorities</option>
            {["Urgent", "High", "Normal", "Low"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <select
            className="select"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter category"
          >
            <option>All categories</option>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        {dataLoading && !requests.length ? (
          <LoadingState label="Loading requests…" />
        ) : filtered.length ? (
          <RequestTable
            requests={filtered}
            manager
            onSelect={setSelected}
          />
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="No matching requests"
            description="Try adjusting the filters or search terms."
          />
        )}
      </section>
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title="Request details"
        size="lg"
      >
        {selected && (
          <div className="review-detail">
            <div className="review-detail-title">
              <div>
                <span>
                  {selected.requestNumber || selected.id} ·{" "}
                  {selected.requester}
                </span>
                <h3>{selected.title}</h3>
              </div>
              <StatusBadge status={selected.status} />
            </div>
            <p className="review-description">{selected.description}</p>
            <div className="admin-detail-grid">
              <div>
                <span>Category</span>
                <b>{selected.category}</b>
              </div>
              <div>
                <span>Priority</span>
                <b>
                  <PriorityBadge priority={selected.priority} />
                </b>
              </div>
              <div>
                <span>Requester</span>
                <b>{selected.requester}</b>
              </div>
              <div>
                <span>Assigned technician</span>
                <b>{selected.assignedTo || "Not assigned"}</b>
              </div>
              <div>
                <span>Building</span>
                <b>{selected.building || "Not specified"}</b>
              </div>
              <div>
                <span>Room</span>
                <b>{selected.room || "Not specified"}</b>
              </div>
              <div>
                <span>Asset</span>
                <b>{selected.asset || "Not specified"}</b>
              </div>
              <div>
                <span>Due date</span>
                <b>{selected.due || "Not set"}</b>
              </div>
            </div>
            <div className="review-location">
              <MapPin size={14} />
              <span>Location</span>
              <b>{requestLocation(selected) || "Not specified"}</b>
            </div>
            <div className="divider" />
            <h4>Activity</h4>
            {selected.updates?.length ? (
              <RequestTimeline updates={selected.updates} />
            ) : (
              <p className="muted small">No activity recorded yet.</p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
