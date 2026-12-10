import { useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Camera,
  CheckCircle2,
  CirclePause,
  MapPin,
  Play,
  UserRound,
  Wrench,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { requestLocation } from "../../utils/statusHelpers.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import PriorityBadge from "../../components/common/PriorityBadge.jsx";
import RequestTimeline from "../../components/requests/RequestTimeline.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import "./WorkOrderDetailsPage.css";

export default function WorkOrderDetailsPage() {
  const { id } = useParams();
  const {
    workOrders,
    requests,
    dataLoading,
    acceptOrder,
    progressOrder,
    finishOrder,
  } = useWorkspace();
  const order = workOrders.find(
    (item) => item.id === id || item.requestId === id || item.rawRequestId === id,
  );
  const request =
    order && requests.find((item) => item.rawId === order.rawRequestId);
  const [notes, setNotes] = useState(order?.notes || "");
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);

  if (dataLoading && !order)
    return <LoadingState label="Loading work order…" />;

  if (!order)
    return (
      <EmptyState
        title="Work order not found"
        description="This work order may not be available right now."
        action={
          <Button to="/technician/dashboard" icon={ArrowLeft}>
            Back to my work
          </Button>
        }
      />
    );

  const run = async (action) => {
    if (busy) return;
    setBusy(true);
    await action();
    setBusy(false);
  };

  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (file) setPhoto({ name: file.name, url: URL.createObjectURL(file) });
  };

  const status = order.statusValue;

  return (
    <div className="work-order-details-page">
      <PageHeader
        eyebrow={`WORK ORDER ${order.label || order.id}`}
        title={order.title}
        description="Review the work details, then record progress as you go."
        actions={
          <Link className="back-link" to="/technician/dashboard">
            <ArrowLeft size={14} /> Back to my work
          </Link>
        }
      />
      <div className="work-order-detail-grid">
        <div className="stack">
          <section className="card panel work-order-overview">
            <div className="wo-detail-status">
              <span className="wo-detail-icon">
                <Wrench size={17} />
              </span>
              <StatusBadge status={order.status} />
              <PriorityBadge priority={order.priority} />
            </div>
            <p>
              {request?.description ||
                "Review the work order instructions and confirm the reported issue on site."}
            </p>
            <div className="wo-detail-facts">
              <div>
                <MapPin size={15} />
                <span>
                  <small>Location</small>
                  <b>{order.location || requestLocation(request)}</b>
                </span>
              </div>
              <div>
                <CalendarDays size={15} />
                <span>
                  <small>Due date</small>
                  <b>{order.due || "Not set"}</b>
                </span>
              </div>
              <div>
                <UserRound size={15} />
                <span>
                  <small>Requester</small>
                  <b>{request?.requester || order.requester || "Not set"}</b>
                </span>
              </div>
              <div>
                <Wrench size={15} />
                <span>
                  <small>Asset / equipment</small>
                  <b>{order.asset || "Not specified"}</b>
                </span>
              </div>
            </div>
          </section>
          <section className="card panel work-instructions">
            <div className="section-title">
              <div>
                <h2>Work instructions</h2>
                <p>Notes from facilities for this assignment.</p>
              </div>
            </div>
            <div className="instruction-copy">
              {order.instructions ||
                "Inspect the reported issue, confirm the cause, and record the repair performed."}
            </div>
            {order.notes && (
              <div className="existing-work-note">
                <b>Latest work note</b>
                <p>{order.notes}</p>
              </div>
            )}
          </section>
          <section className="card panel work-progress">
            <div className="section-title">
              <div>
                <h2>Work progress</h2>
                <p>Updates are added as work progresses.</p>
              </div>
            </div>
            {request?.updates?.length ? (
              <RequestTimeline updates={request.updates} />
            ) : (
              <EmptyState
                title="No progress updates yet"
                description="Activity appears here once the work order moves forward."
              />
            )}
          </section>
        </div>
        <aside className="stack">
          <section className="card panel work-actions">
            <div className="section-title">
              <div>
                <h2>Update status</h2>
                <p>Use the next action that matches the job.</p>
              </div>
            </div>
            <div className="work-action-buttons">
              {status === "assigned" && (
                <Button
                  icon={CheckCircle2}
                  onClick={() => run(() => acceptOrder(order.id))}
                  disabled={busy}
                >
                  Accept work order
                </Button>
              )}
              {["assigned", "accepted"].includes(status) && (
                <Button
                  variant="secondary"
                  icon={Play}
                  onClick={() =>
                    run(() =>
                      progressOrder({
                        workOrderId: order.id,
                        status: "in_progress",
                        message: "Work started.",
                      }),
                    )
                  }
                  disabled={busy}
                >
                  Start work
                </Button>
              )}
              {status === "in_progress" && (
                <Button
                  variant="secondary"
                  icon={CirclePause}
                  onClick={() =>
                    run(() =>
                      progressOrder({
                        workOrderId: order.id,
                        status: "on_hold",
                        message: "Work put on hold.",
                      }),
                    )
                  }
                  disabled={busy}
                >
                  Put on hold
                </Button>
              )}
              {status === "on_hold" && (
                <Button
                  variant="secondary"
                  icon={Play}
                  onClick={() =>
                    run(() =>
                      progressOrder({
                        workOrderId: order.id,
                        status: "in_progress",
                        message: "Work resumed.",
                      }),
                    )
                  }
                  disabled={busy}
                >
                  Resume work
                </Button>
              )}
              {["accepted", "in_progress", "on_hold"].includes(status) && (
                <Button
                  variant="secondary"
                  icon={CheckCircle2}
                  onClick={() =>
                    run(() =>
                      finishOrder({
                        workOrderId: order.id,
                        completionNotes: notes,
                      }),
                    )
                  }
                  disabled={busy}
                >
                  Mark as completed
                </Button>
              )}
              {status === "completed" && (
                <div className="already-complete">
                  <CheckCircle2 size={15} />
                  This work order is marked complete.
                </div>
              )}
            </div>
            <label className="form-field completion-notes">
              <span>
                Completion notes <small>(saved with completion)</small>
              </span>
              <textarea
                className="textarea"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Describe what you found and the repair performed…"
              />
            </label>
            <div className="photo-capture">
              <input
                id="work-photo"
                type="file"
                accept="image/*"
                hidden
                onChange={onPhoto}
              />
              <label htmlFor="work-photo">
                <Camera size={15} />
                <span>
                  <b>Add a job photo</b>
                  <small>Photo upload is not enabled yet</small>
                </span>
              </label>
              {photo && (
                <div className="job-photo-preview">
                  <img src={photo.url} alt="Work order preview" />
                  <small>{photo.name} · not uploaded</small>
                </div>
              )}
            </div>
          </section>
          <section className="card panel assignment-card">
            <div className="section-title">
              <h2>Assignment</h2>
              <StatusBadge status={order.status} />
            </div>
            <div className="assigned-tech">
              <span className="avatar">
                {(order.assignedTo || "—")
                  .split(" ")
                  .map((p) => p[0])
                  .join("")}
              </span>
              <div>
                <b>{order.assignedTo || "Not assigned"}</b>
                <small>Assigned technician</small>
              </div>
            </div>
            <div className="assignment-detail">
              <span>Work order ID</span>
              <b>{order.id}</b>
            </div>
            <div className="assignment-detail">
              <span>Linked request</span>
              <b>{request?.requestNumber || order.requestId}</b>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
