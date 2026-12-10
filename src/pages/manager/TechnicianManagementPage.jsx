import { useMemo, useState } from "react";
import {
  Edit3,
  Info,
  Mail,
  Phone,
  Search,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import PageHeader from "../../components/common/PageHeader.jsx";
import SearchBar from "../../components/common/SearchBar.jsx";
import Modal from "../../components/common/Modal.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import EmptyState from "../../components/common/EmptyState.jsx";
import Button from "../../components/common/Button.jsx";
import "./TechnicianManagementPage.css";

const blank = {
  name: "",
  email: "",
  phone: "",
  capacity: 0,
  skills: "",
  availability: "Available",
};

export default function TechnicianManagementPage() {
  const { technicians, updateTechnician } = useWorkspace();
  const [query, setQuery] = useState("");
  const [availability, setAvailability] = useState("All availability");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(
    () =>
      technicians.filter(
        (t) =>
          (availability === "All availability" ||
            t.availability === availability) &&
          `${t.name} ${t.email} ${t.skills.join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [technicians, availability, query],
  );

  const edit = (tech) => {
    setEditing(tech);
    setForm({
      name: tech.name || "",
      email: tech.email || "",
      phone: tech.phone || "",
      capacity: tech.capacity ?? 0,
      skills: tech.skills.join(", "),
      availability: tech.availability || "Available",
    });
  };

  const close = () => {
    if (busy) return;
    setEditing(null);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!editing || busy) return;
    setBusy(true);
    const saved = await updateTechnician({
      id: editing.id,
      name: form.name.trim(),
      phone: form.phone.trim(),
      availability: form.availability,
      capacity: Number(form.capacity) || 0,
      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    });
    setBusy(false);
    if (saved) setEditing(null);
  };

  return (
    <div className="technician-management-page">
      <PageHeader
        eyebrow="TEAM MANAGEMENT"
        title="Technicians"
        description="Keep skills, availability, and workloads easy to see."
        actions={
          <span className="directory-tag">
            <Info size={14} />
            New technician accounts are created by an administrator
          </span>
        }
      />
      <div className="team-summary">
        <div className="team-summary-icon">
          <UsersRound size={19} />
        </div>
        <div>
          <b>{technicians.length} technicians</b>
          <small>
            {technicians.filter((t) => t.availability === "Available").length}{" "}
            currently available
          </small>
        </div>
        <span className="team-summary-sep" />
        <div className="team-work-total">
          <b>{technicians.reduce((sum, t) => sum + t.active, 0)}</b>
          <small>active work orders</small>
        </div>
      </div>
      <section className="card tech-directory">
        <div className="tech-toolbar">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search name or skill…"
          />
          <label className="availability-filter">
            <span>Availability</span>
            <select
              className="select"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
            >
              <option>All availability</option>
              <option>Available</option>
              <option>On job</option>
              <option>Unavailable</option>
            </select>
          </label>
        </div>
        {filtered.length ? (
          <div className="tech-grid">
            {filtered.map((tech) => (
              <article className="tech-card" key={tech.id}>
                <div className="tech-card-head">
                  <span className="avatar lg">{tech.initials}</span>
                  <button
                    className="icon-button"
                    onClick={() => edit(tech)}
                    aria-label={`Edit ${tech.name}`}
                  >
                    <Edit3 size={15} />
                  </button>
                </div>
                <div className="tech-name-row">
                  <div>
                    <h3>{tech.name}</h3>
                    <small>{tech.id}</small>
                  </div>
                  <StatusBadge status={tech.availability} />
                </div>
                <div className="tech-contact">
                  <span>
                    <Mail size={13} />
                    {tech.email || "Email not set"}
                  </span>
                  <span>
                    <Phone size={13} />
                    {tech.phone || "Contact details not set"}
                  </span>
                </div>
                <div className="tech-skills-label">SKILLS</div>
                <div className="tech-skills">
                  {tech.skills.length ? (
                    tech.skills.map((skill) => <span key={skill}>{skill}</span>)
                  ) : (
                    <span>No skills recorded</span>
                  )}
                </div>
                <div className="tech-load-head">
                  <span>Active workload</span>
                  <b>
                    {tech.active}{" "}
                    <small>/ {tech.capacity || "—"}</small>
                  </b>
                </div>
                <div className="tech-load-track">
                  <i
                    style={{
                      width: `${tech.capacity ? Math.min(100, (tech.active / tech.capacity) * 100) : 0}%`,
                    }}
                  />
                </div>
                <button className="tech-edit-link" onClick={() => edit(tech)}>
                  View / edit profile <Edit3 size={12} />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No technicians found"
            description={
              query || availability !== "All availability"
                ? "Try another search or change the availability filter."
                : "Technician profiles will appear here once staff accounts are created."
            }
          />
        )}
      </section>
      <Modal
        open={Boolean(editing)}
        onClose={close}
        title="Edit technician profile"
      >
        {editing && (
          <form className="tech-modal-form" onSubmit={submit}>
            <label className="form-field">
              <span>Full name</span>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>
            <label className="form-field">
              <span>Email</span>
              <input className="input" value={form.email} readOnly />
              <small>
                Email addresses are managed through the account, not this
                profile.
              </small>
            </label>
            <label className="form-field">
              <span>Phone</span>
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="Optional"
              />
            </label>
            <label className="form-field">
              <span>
                Skills <small>(comma-separated)</small>
              </span>
              <input
                className="input"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="Electrical, Plumbing"
              />
            </label>
            <label className="form-field">
              <span>Availability</span>
              <select
                className="select"
                value={form.availability}
                onChange={(e) =>
                  setForm({ ...form, availability: e.target.value })
                }
              >
                <option>Available</option>
                <option>On job</option>
                <option>Unavailable</option>
              </select>
            </label>
            <label className="form-field">
              <span>Capacity</span>
              <input
                className="input"
                type="number"
                min="0"
                value={form.capacity}
                onChange={(e) =>
                  setForm({ ...form, capacity: e.target.value })
                }
              />
            </label>
            <div className="tech-modal-actions">
              <Button variant="secondary" onClick={close} disabled={busy}>
                Cancel
              </Button>
              <Button type="submit" icon={UserRound} disabled={busy}>
                {busy ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
