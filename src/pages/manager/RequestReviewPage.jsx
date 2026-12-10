import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  ClipboardCheck,
  ExternalLink,
  MapPin,
  X,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { requestLocation } from "../../utils/statusHelpers.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import RequestTable from "../../components/requests/RequestTable.jsx";
import Modal from "../../components/common/Modal.jsx";
import ConfirmationDialog from "../../components/common/ConfirmationDialog.jsx";
import Button from "../../components/common/Button.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import PriorityBadge from "../../components/common/PriorityBadge.jsx";
import TechnicianRecommendation from "../../components/workOrders/TechnicianRecommendation.jsx";
import "./RequestReviewPage.css";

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

const blankAssignment = { technicianId: "", instructions: "", dueDate: "" };

export default function RequestReviewPage() {
  const { requests, technicians, notify, reviewRequest, assignRequest } =
    useWorkspace();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [status, setStatus] = useState("All statuses");
  const [priority, setPriority] = useState("All priorities");
  const [category, setCategory] = useState("All categories");
  const [selected, setSelected] = useState(null);
  const [assignment, setAssignment] = useState(blankAssignment);
  const [pendingReject, setPendingReject] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => setQuery(searchParams.get("q") || ""), [searchParams]);

  const filtered = useMemo(
    () =>
      requests.filter(
        (r) =>
          (status === "All statuses" || r.status === status) &&
          (priority === "All priorities" || r.priority === priority) &&
          (category === "All categories" || r.category === category) &&
          `${r.id} ${r.requestNumber || ""} ${r.title} ${r.building} ${r.requester}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [requests, status, priority, category, query],
  );

  const openReview = (request) => {
    setSelected(request);
    setAssignment({
      technicianId: request.assignedTechnicianId || "",
      instructions: request.workOrderInstructions || "",
      dueDate: request.workOrderDue || "",
    });
  };

  const close = () => {
    setSelected(null);
    setAssignment(blankAssignment);
  };

  const approve = async () => {
    if (!selected || busy) return;
    setBusy(true);
    const ok = await reviewRequest({
      requestId: selected.rawId,
      approved: true,
      message: "Approved by facilities review.",
    });
    setBusy(false);
    if (ok) close();
  };

  const finishReject = async () => {
    if (!pendingReject || busy) return;
    setBusy(true);
    const ok = await reviewRequest({
      requestId: pendingReject.rawId,
      approved: false,
      message: "Rejected after facilities review.",
    });
    setBusy(false);
    if (ok) {
      setPendingReject(null);
      close();
    }
  };

  const confirmAssignment = async () => {
    if (!selected || busy) return;
    if (!assignment.technicianId) {
      notify("Choose a technician before confirming", "error");
      return;
    }
    setBusy(true);
    let ok = true;
    if (selected.statusValue === "awaiting_review") {
      ok = await reviewRequest({
        requestId: selected.rawId,
        approved: true,
        message: "Approved and queued for assignment.",
      });
    }
    if (ok) {
      ok = await assignRequest({
        requestId: selected.rawId,
        technicianId: assignment.technicianId,
        instructions: assignment.instructions,
        dueDate: assignment.dueDate || null,
      });
    }
    setBusy(false);
    if (ok) close();
  };

  const similar = selected
    ? requests.filter(
        (r) =>
          r.rawId !== selected.rawId &&
          r.building === selected.building &&
          r.category === selected.category &&
          r.status !== "Rejected",
      )
    : [];

  return (
    <div className="request-review-page">
      <PageHeader
        eyebrow="FACILITIES WORKSPACE"
        title="Request review"
        description="Triage incoming reports, approve or reject them, and create a clear next step."
        actions={
          <span className="review-queue-count">
            <ClipboardCheck size={15} />
            {requests.filter((r) => r.statusValue === "awaiting_review").length}{" "}
            awaiting review
          </span>
        }
      />
      <section className="card review-table-card">
        <div className="review-toolbar">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search title, location, requester…"
          />
          <div className="review-filters">
            <select
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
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
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              aria-label="Filter priority"
            >
              <option>All priorities</option>
              {["Urgent", "High", "Normal", "Low"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <select
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter category"
            >
              <option>All categories</option>
              {categories.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="review-table-head">
          <div>
            <b>{filtered.length}</b> requests{" "}
            <span>· Sorted by most recent</span>
          </div>
        </div>
        <RequestTable requests={filtered} manager onSelect={openReview} />
      </section>
      <Modal
        open={Boolean(selected)}
        onClose={close}
        title="Review maintenance request"
        size="lg"
      >
        {selected && (
          <div className="review-detail">
            <div className="review-detail-title">
              <div>
                <span>
                  {selected.requestNumber || selected.id} · Submitted{" "}
                  {new Date(selected.submitted).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <h3>{selected.title}</h3>
              </div>
              <StatusBadge status={selected.status} />
            </div>
            <p className="review-description">{selected.description}</p>
            <div className="review-fields">
              <div className="form-field">
                <span>Category</span>
                <b>{selected.category}</b>
              </div>
              <div className="form-field">
                <span>Priority</span>
                <b>
                  <PriorityBadge priority={selected.priority} />
                </b>
              </div>
              <div className="form-field">
                <span>Requester</span>
                <b>{selected.requester}</b>
              </div>
              <div className="form-field">
                <span>Building</span>
                <b>{selected.building || "Not specified"}</b>
              </div>
              <div className="form-field">
                <span>Floor</span>
                <b>{selected.floor || "Not specified"}</b>
              </div>
              <div className="form-field">
                <span>Room / area</span>
                <b>{selected.room || "Not specified"}</b>
              </div>
            </div>
            <div className="review-location">
              <MapPin size={14} />
              <span>Submitted location</span>
              <b>{requestLocation(selected) || "Not specified"}</b>
            </div>
            {similar.length > 0 && (
              <div className="review-similar">
                <b>
                  {similar.length} possible similar request
                  {similar.length > 1 ? "s" : ""}
                </b>
                {similar.slice(0, 2).map((item) => (
                  <Link
                    key={item.rawId}
                    to={`/manager/requests?q=${encodeURIComponent(item.id)}`}
                  >
                    {item.title} · {item.status}
                    <ExternalLink size={11} />
                  </Link>
                ))}
              </div>
            )}
            {selected.statusValue === "awaiting_review" ||
            selected.statusValue === "approved" ? (
              <div className="review-assignment">
                <div className="review-assignment-head">
                  <h4>Assign a technician</h4>
                  <span>Creates the work order</span>
                </div>
                <TechnicianRecommendation
                  technicians={technicians}
                  category={selected.category}
                  selected={assignment.technicianId}
                  onSelect={(technicianId) =>
                    setAssignment((current) => ({
                      ...current,
                      technicianId,
                    }))
                  }
                />
                <div className="review-fields">
                  <label className="form-field">
                    <span>Due date</span>
                    <input
                      className="input"
                      type="date"
                      value={assignment.dueDate}
                      onChange={(event) =>
                        setAssignment((current) => ({
                          ...current,
                          dueDate: event.target.value,
                        }))
                      }
                    />
                  </label>
                  <label className="form-field full">
                    <span>Work instructions</span>
                    <textarea
                      className="textarea"
                      value={assignment.instructions}
                      onChange={(event) =>
                        setAssignment((current) => ({
                          ...current,
                          instructions: event.target.value,
                        }))
                      }
                      placeholder="Add context or access notes for the technician…"
                    />
                  </label>
                </div>
              </div>
            ) : null}
            {selected.statusValue === "awaiting_review" ? (
              <div className="review-modal-actions">
                <Button
                  variant="danger"
                  onClick={() => setPendingReject(selected)}
                  icon={X}
                  disabled={busy}
                >
                  Reject request
                </Button>
                <div>
                  <Button
                    variant="secondary"
                    onClick={approve}
                    icon={Check}
                    disabled={busy}
                  >
                    Approve only
                  </Button>
                  <Button
                    onClick={confirmAssignment}
                    icon={ArrowRight}
                    disabled={busy}
                  >
                    Approve & assign
                  </Button>
                </div>
              </div>
            ) : selected.statusValue === "approved" ? (
              <div className="review-modal-actions">
                <span className="review-action-note">
                  Request approved · choose a technician to create the work
                  order.
                </span>
                <Button
                  onClick={confirmAssignment}
                  icon={ArrowRight}
                  disabled={busy}
                >
                  Assign technician
                </Button>
              </div>
            ) : (
              <p className="review-action-note">
                This request has moved beyond review. Decisions are locked to
                keep its work order and request status in sync.
              </p>
            )}
          </div>
        )}
      </Modal>
      <ConfirmationDialog
        open={Boolean(pendingReject)}
        onCancel={() => setPendingReject(null)}
        onConfirm={finishReject}
        title="Reject this request?"
        message="The requester will be notified and the request will be closed as rejected."
        confirmLabel={busy ? "Rejecting…" : "Reject request"}
        danger
      />
    </div>
  );
}
