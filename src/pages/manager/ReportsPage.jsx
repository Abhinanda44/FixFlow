import { useMemo } from "react";
import {
  BarChart3,
  Clock3,
  Download,
  MapPin,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import "./ReportsPage.css";

const colors = [
  "#5576d5",
  "#3ca38f",
  "#d99c44",
  "#8a78d0",
  "#bdc6d4",
  "#d57473",
];
const categoryMix = [
  { name: "Electrical", color: "#4c73df" },
  { name: "Plumbing", color: "#45aaa4" },
  { name: "HVAC", color: "#836be2" },
  { name: "IT / Network", color: "#e6a34e" },
  { name: "Furniture & other", color: "#a8b2c3" },
];
const monthFormatter = new Intl.DateTimeFormat("en-US", { month: "short" });

export default function ReportsPage() {
  const { requests, technicians } = useWorkspace();
  const monthlyTrend = useMemo(() => {
    const now = new Date();
    const buckets = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      buckets.push({
        key: `${date.getFullYear()}-${date.getMonth()}`,
        month: monthFormatter.format(date),
        value: 0,
      });
    }
    const byKey = new Map(buckets.map((bucket) => [bucket.key, bucket]));
    requests.forEach((request) => {
      if (!request.createdAt) return;
      const created = new Date(request.createdAt);
      const bucket = byKey.get(`${created.getFullYear()}-${created.getMonth()}`);
      if (bucket) bucket.value += 1;
    });
    return buckets;
  }, [requests]);
  const completedDurations = useMemo(
    () =>
      requests
        .filter((request) => request.workOrderCompletedAt && request.createdAt)
        .map(
          (request) =>
            (new Date(request.workOrderCompletedAt) -
              new Date(request.createdAt)) /
            86400000,
        )
        .filter((value) => Number.isFinite(value) && value >= 0),
    [requests],
  );
  const averageResolution = completedDurations.length
    ? `${(completedDurations.reduce((sum, value) => sum + value, 0) / completedDurations.length).toFixed(1)} days`
    : "—";
  const maxMonth = Math.max(1, ...monthlyTrend.map((item) => item.value));
  const statusData = useMemo(() => {
    const names = [
      "Awaiting review",
      "In progress",
      "Completed",
      "On hold",
      "Approved",
      "Assigned",
      "Accepted",
    ];
    return names.map((name) => ({
      name,
      value: requests.filter((r) => r.status === name).length,
    }));
  }, [requests]);
  const catData = useMemo(
    () =>
      categoryMix.map((item) => ({
        ...item,
        value: requests.filter((r) =>
          r.category
            .toLowerCase()
            .includes(item.name.toLowerCase().split(" ")[0]),
        ).length,
      })),
    [requests],
  );
  const locations = useMemo(() => {
    const map = {};
    requests
      .filter((r) => r.status !== "Rejected")
      .forEach((r) => (map[r.building] = (map[r.building] || 0) + 1));
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [requests]);
  const maxStatus = Math.max(1, ...statusData.map((x) => x.value));
  const maxCat = Math.max(1, ...catData.map((x) => x.value));

  return (
    <div className="reports-page">
      <PageHeader
        eyebrow="FACILITIES INSIGHTS"
        title="Reports & analytics"
        description="A snapshot of request volume, status, and the team’s workload."
        actions={
          <Button
            variant="secondary"
            icon={Download}
            onClick={() => window.print()}
          >
            Export view
          </Button>
        }
      />
      <div className="report-kpis">
        <article className="report-kpi card">
          <span>
            <Clock3 size={16} />
          </span>
          <div>
            <small>Average resolution time</small>
            <b>{averageResolution}</b>
            <em>
              {completedDurations.length
                ? `${completedDurations.length} completed work order${completedDurations.length === 1 ? "" : "s"}`
                : "No completed work orders yet"}
            </em>
          </div>
        </article>
        <article className="report-kpi card">
          <span className="report-teal">
            <TrendingUp size={16} />
          </span>
          <div>
            <small>Requests recorded</small>
            <b>{requests.length}</b>
            <em>Across all locations</em>
          </div>
        </article>
        <article className="report-kpi card">
          <span className="report-amber">
            <UsersRound size={16} />
          </span>
          <div>
            <small>Technicians on roster</small>
            <b>{technicians.length}</b>
            <em>
              {technicians.length
                ? `${technicians.filter((tech) => tech.availability === "Available").length} available now`
                : "No technicians connected"}
            </em>
          </div>
        </article>
      </div>
      <div className="report-grid">
        <section className="card panel report-card">
          <div className="section-title">
            <div>
              <h2>Monthly request trend</h2>
              <p>Requests reported · last 6 months</p>
            </div>
            <span className="report-pill">
              <TrendingUp size={12} />6 months
            </span>
          </div>
          <div
            className="monthly-chart"
            role="img"
            aria-label="Monthly request trend for the last six months"
          >
            <div className="chart-y">
              <span>{maxMonth}</span>
              <span>{Math.max(1, Math.round(maxMonth * 0.66))}</span>
              <span>{Math.max(1, Math.round(maxMonth * 0.33))}</span>
              <span>0</span>
            </div>
            <div className="monthly-bars">
              {monthlyTrend.map((m, i) => (
                <div className="monthly-col" key={`${m.month}-${i}`}>
                  <span className="bar-value">{m.value}</span>
                  <i
                    style={{
                      height: `${(m.value / maxMonth) * 100}%`,
                      background: i === monthlyTrend.length - 1 ? "#48a89a" : "#7790dc",
                    }}
                  />
                  <small>{m.month}</small>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="card panel report-card">
          <div className="section-title">
            <div>
              <h2>Requests by status</h2>
              <p>Distribution in the current dataset</p>
            </div>
            <BarChart3 size={16} color="#8995a9" />
          </div>
          <div className="status-chart">
            {statusData.map((item, index) => (
              <div className="status-bar-row" key={item.name}>
                <span>{item.name}</span>
                <div>
                  <i
                    style={{
                      width: `${(item.value / maxStatus) * 100}%`,
                      background: colors[index],
                    }}
                  />
                </div>
                <b>{item.value}</b>
              </div>
            ))}
          </div>
        </section>
        <section className="card panel report-card">
          <div className="section-title">
            <div>
              <h2>Requests by category</h2>
              <p>Top categories · current request mix</p>
            </div>
          </div>
          <div className="category-report-list">
            {catData.map((item, index) => (
              <div className="category-report-row" key={item.name}>
                <span
                  className="category-swatch"
                  style={{ background: colors[index] }}
                />
                <span>{item.name}</span>
                <div>
                  <i
                    style={{
                      width: `${(item.value / maxCat) * 100}%`,
                      background: colors[index],
                    }}
                  />
                </div>
                <b>{item.value}</b>
              </div>
            ))}
          </div>
        </section>
        <section className="card panel report-card">
          <div className="section-title">
            <div>
              <h2>Technician workload</h2>
              <p>Active work orders versus capacity</p>
            </div>
            <UsersRound size={16} color="#8995a9" />
          </div>
          {technicians.length ? (
            <div className="report-workload-list">
              {technicians.map((tech) => (
                <div className="report-workload" key={tech.id}>
                  <span className="avatar sm">{tech.initials}</span>
                  <span className="report-tech-name">
                    {tech.name}
                    <small>{tech.availability}</small>
                  </span>
                  <div className="report-load-track">
                    <i
                      style={{
                        width: `${tech.capacity ? Math.min(100, (tech.active / tech.capacity) * 100) : 0}%`,
                      }}
                    />
                  </div>
                  <b>
                    {tech.active}/{tech.capacity}
                  </b>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={UsersRound}
              title="No technician data"
              description="Workload appears once technicians are connected."
            />
          )}
        </section>
        <section className="card panel report-card repeat-card">
          <div className="section-title">
            <div>
              <h2>
                <MapPin size={15} /> Repeat-issue locations
              </h2>
              <p>Locations with the most reported requests</p>
            </div>
          </div>
          {locations.length ? (
            locations.map(([name, value], index) => (
              <div className="repeat-row" key={name}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <b>{name}</b>
                <i
                  style={{
                    width: `${(value / Math.max(1, locations[0]?.[1])) * 65}px`,
                  }}
                />
                <strong>{value}</strong>
              </div>
            ))
          ) : (
            <EmptyState
              icon={MapPin}
              title="No location data"
              description="Repeat-issue locations appear once requests are recorded."
            />
          )}
        </section>
        <section className="report-note">
          <Clock3 size={14} /> Analytics reflect the live requests, work orders,
          and technician profiles loaded for your workspace.
        </section>
      </div>
    </div>
  );
}
