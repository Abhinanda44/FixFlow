import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FilePlus2 } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import RequestTable from "../../components/requests/RequestTable.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import "./MyRequestsPage.css";
export default function MyRequestsPage() {
  const { requests, dataLoading } = useWorkspace();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [status, setStatus] = useState("All statuses");
  const [category, setCategory] = useState("All categories");
  useEffect(() => setQuery(searchParams.get("q") || ""), [searchParams]);
  const own = requests;
  const filtered = useMemo(
    () =>
      own.filter(
        (r) =>
          (status === "All statuses" || r.status === status) &&
          (category === "All categories" || r.category === category) &&
          `${r.title} ${r.id} ${r.requestNumber || ""} ${r.building} ${r.room}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [own, status, category, query],
  );
  return (
    <div className="my-requests-page">
      <PageHeader
        eyebrow="REQUESTER WORKSPACE"
        title="My requests"
        description="Track your reports and see the latest progress."
        actions={
          <Button to="/requester/new-request" icon={FilePlus2}>
            New request
          </Button>
        }
      />
      <section className="card requests-list-card">
        <div className="requests-toolbar">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search requests…"
          />
          <div className="filter-group">
            <label>
              <span>Status</span>
              <select
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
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
            </label>
            <label>
              <span>Category</span>
              <select
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option>All categories</option>
                {[
                  "Electrical",
                  "Plumbing",
                  "HVAC / Air Conditioning",
                  "Furniture",
                  "IT / Network",
                  "Cleaning",
                  "Safety",
                  "Other",
                ].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="request-count-line">
          Showing <b>{filtered.length}</b> of <b>{own.length}</b> requests
        </div>
        {dataLoading && !own.length ? (
          <LoadingState label="Loading your requests…" />
        ) : (
          <RequestTable requests={filtered} />
        )}
      </section>
    </div>
  );
}
