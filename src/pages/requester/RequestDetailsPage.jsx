import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  UserRound,
  Wrench,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import { loadRequestDetails } from "../../lib/data.js";
import { requestMatchesKey } from "../../utils/requestKeys.js";
import { formatDate } from "../../utils/formatDate.js";
import { requestLocation } from "../../utils/statusHelpers.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import PriorityBadge from "../../components/common/PriorityBadge.jsx";
import RequestTimeline from "../../components/requests/RequestTimeline.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import Button from "../../components/common/Button.jsx";
import "./RequestDetailsPage.css";

export default function RequestDetailsPage() {
  const { id } = useParams();
  const { requests, dataLoading } = useWorkspace();
  const [remoteRequest, setRemoteRequest] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const listedRequest = useMemo(
    () => requests.find((item) => requestMatchesKey(item, id)) || null,
    [requests, id],
  );

  useEffect(() => {
    if (!id) return undefined;

    let cancelled = false;
    // Render the already-loaded list row immediately, but still fetch the
    // detail so completion notes/timestamps are always current.
    if (!listedRequest && !dataLoading) setDetailLoading(true);
    setDetailError("");
    loadRequestDetails(id)
      .then((found) => {
        if (cancelled) return;
        if (found) setRemoteRequest(found);
        else if (!listedRequest) setRemoteRequest(null);
      })
      .catch((error) => {
        if (cancelled) return;
        if (!listedRequest) {
          setRemoteRequest(null);
          setDetailError(
            error.message || "This request could not be loaded right now.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, listedRequest, dataLoading]);

  const remote = requestMatchesKey(remoteRequest, id) ? remoteRequest : null;
  const request = remote || listedRequest;
  const isCompleted =
    request?.statusValue === "completed" ||
    request?.workOrderStatusValue === "completed";
  const completionLoaded = Boolean(request?.workOrderId);
  const completionNotes = request?.completionNotes?.trim() || "";
  const completionNotesText = completionNotes
    ? completionNotes
    : completionLoaded
      ? "The technician marked this work complete without adding written notes."
      : "The technician’s completion details could not be loaded right now.";
  const completedOn = request?.workOrderCompletedAt
    ? formatDate(request.workOrderCompletedAt, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : completionLoaded
      ? "Not recorded"
      : "Unavailable";
  const completedBy =
    request?.assignedTo ||
    (completionLoaded ? "Assigned technician" : "Unavailable");

  if ((dataLoading || detailLoading) && !request) {
    return <LoadingState label="Loading request details…" />;
  }
  if (!request) {
    return (
      <EmptyState
        title="Request not found"
        description={
          detailError || "This request may not be available right now."
        }
        action={
          <Button to="/requester/requests" icon={ArrowLeft}>
            Back to my requests
          </Button>
        }
      />
    );
  }
  return (
    <div className="request-details-page">
      <PageHeader
        eyebrow={`REQUEST ${request.id}`}
        title={request.title}
        description="Follow the progress of your maintenance report."
        actions={
          <Link className="back-link" to="/requester/requests">
            <ArrowLeft size={14} /> All requests
          </Link>
        }
      />
      <div className="request-detail-layout">
        <div className="stack">
          <section className="card request-overview panel">
            <div className="request-overview-top">
              <div>
                <span className="detail-request-id">{request.id}</span>
                <h2>Request overview</h2>
              </div>
              <div className="row">
                <StatusBadge status={request.status} />
                <PriorityBadge priority={request.priority} />
              </div>
            </div>
            <p className="request-description">{request.description}</p>
            <div className="request-info-grid">
              <div>
                <MapPin size={15} />
                <span>
                  <small>Location</small>
                  <b>{requestLocation(request) || "Location not specified"}</b>
                </span>
              </div>
              <div>
                <Wrench size={15} />
                <span>
                  <small>Category</small>
                  <b>{request.category}</b>
                </span>
              </div>
              <div>
                <CalendarDays size={15} />
                <span>
                  <small>Submitted</small>
                  <b>{formatDate(request.submitted)}</b>
                </span>
              </div>
              <div>
                <UserRound size={15} />
                <span>
                  <small>Assigned technician</small>
                  <b>{request.assignedTo || "Not assigned yet"}</b>
                </span>
              </div>
            </div>
            {request.asset && (
              <div className="asset-chip">
                Asset / equipment <b>{request.asset}</b>
              </div>
            )}
            {request.photo && (
              <div className="request-photo">
                <img src={request.photo} alt="Uploaded maintenance issue" />
                <span>Photo attached to request</span>
              </div>
            )}
          </section>
          {isCompleted && (
            <section className="card panel completion-panel">
              <div className="section-title">
                <div>
                  <h2>Technician’s completion report</h2>
                  <p>What the technician inspected and completed.</p>
                </div>
                <StatusBadge status="Completed" />
              </div>
              <p className="completion-notes-text">{completionNotesText}</p>
              <div className="completion-meta">
                <div>
                  <span>Completed by</span>
                  <b>{completedBy}</b>
                </div>
                <div>
                  <span>Completed on</span>
                  <b>{completedOn}</b>
                </div>
              </div>
            </section>
          )}
          <section className="card panel request-progress">
            <div className="section-title">
              <div>
                <h2>Progress timeline</h2>
                <p>Updates from your facilities team.</p>
              </div>
            </div>
            {request.updates?.length ? (
              <RequestTimeline updates={request.updates} />
            ) : (
              <EmptyState
                title="No activity yet"
                description="Facilities activity will appear here as your request moves forward."
              />
            )}
          </section>
        </div>
        <aside className="stack">
          <section className="card panel requester-help-card">
            <span className="help-card-icon">
              <Wrench size={16} />
            </span>
            <h3>Need to add more context?</h3>
            <p>
              Keep an eye on your request list for updates from the facilities
              team.
            </p>
            <Button variant="secondary" size="sm" to="/requester/requests">
              View all requests
            </Button>
          </section>
          <section className="card panel request-meta-card">
            <h3>Request details</h3>
            <div>
              <span>Request ID</span>
              <b>{request.id}</b>
            </div>
            <div>
              <span>Submitted by</span>
              <b>{request.requester}</b>
            </div>
            <div>
              <span>Due target</span>
              <b>{request.due || "Not scheduled"}</b>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
