import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import PageHeader from "../../components/common/PageHeader.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import LoadingState from "../../components/common/LoadingState.jsx";
import "./Admin.css";

export default function AdminTechniciansPage() {
  const { technicians, dataLoading } = useWorkspace();
  const [query, setQuery] = useState("");
  const [availability, setAvailability] = useState("All availability");

  const rows = useMemo(
    () =>
      technicians.filter(
        (tech) =>
          (availability === "All availability" ||
            tech.availability === availability) &&
          `${tech.name} ${tech.email} ${tech.phone || ""} ${tech.skills.join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [technicians, availability, query],
  );

  return (
    <div className="admin-technicians-page">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="Technician profiles"
        description="Skills, availability, and current workload for the technician roster."
      />
      <section className="card admin-table-card">
        <div className="admin-toolbar">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search technician or skill…"
          />
          <select
            className="select"
            value={availability}
            onChange={(event) => setAvailability(event.target.value)}
            aria-label="Filter availability"
          >
            <option>All availability</option>
            <option>Available</option>
            <option>On job</option>
            <option>Unavailable</option>
          </select>
        </div>
        {dataLoading && !technicians.length ? (
          <LoadingState label="Loading technician profiles…" />
        ) : rows.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Technician</th>
                  <th>Availability</th>
                  <th>Workload</th>
                  <th>Skills</th>
                  <th>Phone</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((tech) => (
                  <tr key={tech.id}>
                    <td>
                      <div className="admin-user-cell">
                        <span className="avatar sm">{tech.initials}</span>
                        <div>
                          <b>{tech.name}</b>
                          <small>{tech.email || "Email not set"}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={tech.availability} />
                    </td>
                    <td>
                      {tech.active} / {tech.capacity || "—"}
                    </td>
                    <td>
                      {tech.skills.length ? (
                        <div className="tech-skills">
                          {tech.skills.map((skill) => (
                            <span key={skill}>{skill}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="muted">No skills recorded</span>
                      )}
                    </td>
                    <td>{tech.phone || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={ShieldCheck}
            title="No technicians found"
            description={
              query || availability !== "All availability"
                ? "Try a different search or availability filter."
                : "Technician profiles appear once staff accounts are created with the technician role."
            }
          />
        )}
      </section>
      <p className="muted small" style={{ marginTop: 14 }}>
        Availability and workload are read-only here. Managers maintain
        technician profiles from the team management page.
      </p>
    </div>
  );
}
