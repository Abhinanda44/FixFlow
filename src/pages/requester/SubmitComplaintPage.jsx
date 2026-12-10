import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  FilePlus2,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useWorkspace } from "../../context/WorkspaceContext.jsx";
import {
  categoryValue,
  priorityValue,
} from "../../utils/statusHelpers.js";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/common/Button.jsx";
import AIAnalysisPanel from "../../components/common/AIAnalysisPanel.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import "./SubmitComplaintPage.css";

const blank = {
  title: "",
  description: "",
  category: "",
  priority: "Normal",
  buildingId: "",
  building: "",
  roomId: "",
  room: "",
  assetId: "",
  asset: "",
};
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

export default function SubmitComplaintPage() {
  const {
    requests,
    buildings,
    rooms,
    assets,
    profile,
    user,
    profileName,
    createRequest,
    analyzeComplaint,
    notify,
    dataLoading,
  } = useWorkspace();
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [analysis, setAnalysis] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [duplicateStep, setDuplicateStep] = useState(false);
  const [busy, setBusy] = useState(false);

  const availableRooms = useMemo(
    () => rooms.filter((room) => room.building_id === form.buildingId),
    [rooms, form.buildingId],
  );
  const availableAssets = useMemo(
    () =>
      assets.filter(
        (asset) =>
          (!form.buildingId || asset.building_id === form.buildingId) &&
          (!form.roomId || asset.room_id === form.roomId),
      ),
    [assets, form.buildingId, form.roomId],
  );

  const update = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    if (duplicateStep) setDuplicateStep(false);
  };

  const chooseBuilding = (event) => {
    const building = buildings.find((item) => item.id === event.target.value);
    setForm((current) => ({
      ...current,
      buildingId: building?.id || "",
      building: building?.name || "",
      roomId: "",
      room: "",
      assetId: "",
      asset: "",
    }));
    if (duplicateStep) setDuplicateStep(false);
  };

  const chooseRoom = (event) => {
    const room = rooms.find((item) => item.id === event.target.value);
    setForm((current) => ({
      ...current,
      roomId: room?.id || "",
      room: room?.name || "",
      assetId: "",
      asset: "",
    }));
    if (duplicateStep) setDuplicateStep(false);
  };

  const chooseAsset = (event) => {
    const asset = assets.find((item) => item.id === event.target.value);
    setForm((current) => ({
      ...current,
      assetId: asset?.id || "",
      asset: asset?.name || "",
    }));
    if (duplicateStep) setDuplicateStep(false);
  };

  const runAnalysis = () => {
    if (!form.title.trim() && !form.description.trim()) {
      notify("Add a title or a few details before requesting suggestions");
      return;
    }
    const result = analyzeComplaint(form);
    setAnalysis(result);
    setForm((current) => ({
      ...current,
      category: current.category || result.category,
      priority: current.priority || result.urgency,
    }));
  };

  const submit = async (allowSimilar = false) => {
    if (busy) return;
    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.category ||
      !form.buildingId
    ) {
      notify("Complete the required details before submitting");
      return;
    }
    if (!profile?.id) {
      notify("Your session is not ready. Please sign in again.", "error");
      return;
    }
    const matches = requests
      .filter(
        (item) =>
          item.status !== "Rejected" &&
          item.category === form.category &&
          item.buildingId === form.buildingId,
      )
      .slice(0, 2);
    if (matches.length && !allowSimilar) {
      setSimilar(matches);
      setDuplicateStep(true);
      return;
    }

    setBusy(true);
    // Only these columns are insertable by the requester role. Status,
    // request_number, id, timestamps, and AI suggestion fields are generated
    // by the database and must not be sent from the client.
    const payload = {
      requester_id: user?.id || profile.id,
      building_id: form.buildingId || null,
      room_id: form.roomId || null,
      asset_id: form.assetId || null,
      title: form.title.trim(),
      description: form.description.trim(),
      category: categoryValue(form.category),
      priority: priorityValue(analysis?.urgency || form.priority || "Normal"),
    };
    const saved = await createRequest(payload);
    setBusy(false);
    if (saved) {
      setForm(blank);
      setAnalysis(null);
      setPhoto(null);
      setSimilar([]);
      setDuplicateStep(false);
      navigate("/requester/requests");
    }
  };

  const onPhoto = (event) => {
    const file = event.target.files?.[0];
    if (file) setPhoto({ name: file.name, url: URL.createObjectURL(file) });
  };

  return (
    <div className="submit-complaint-page">
      <PageHeader
        eyebrow="NEW MAINTENANCE REQUEST"
        title="Tell us what needs attention"
        description="Share the details you know. You can always add more context later."
        actions={
          <Link className="back-link" to="/requester/dashboard">
            <ArrowLeft size={14} /> Back to dashboard
          </Link>
        }
      />
      <div className="submit-layout">
        <form
          className="card complaint-form"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <div className="form-section-heading">
            <span>01</span>
            <div>
              <h2>Describe the issue</h2>
              <p>Required details are marked with an asterisk.</p>
            </div>
          </div>
          <div className="form-grid">
            <label className="form-field full">
              <span>
                Issue title <i>*</i>
              </span>
              <input
                className="input"
                name="title"
                value={form.title}
                onChange={update}
                placeholder="e.g. Ceiling fan not working in Room 204"
                required
                maxLength={100}
              />
              <small>Keep it short and specific.</small>
            </label>
            <label className="form-field full">
              <span>
                What’s happening? <i>*</i>
              </span>
              <textarea
                className="textarea"
                name="description"
                value={form.description}
                onChange={update}
                placeholder="Describe what you noticed, when it started, and anything you have already tried…"
                required
                minLength={10}
              />
              <small>
                The more context you share, the easier it is to route your
                request.
              </small>
            </label>
            <label className="form-field">
              <span>
                Category <i>*</i>
              </span>
              <select
                className="select"
                name="category"
                value={form.category}
                onChange={update}
                required
              >
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
            </label>
            <label className="form-field">
              <span>
                Building <i>*</i>
              </span>
              <select
                className="select"
                name="building"
                value={form.buildingId}
                onChange={chooseBuilding}
                required
                disabled={dataLoading || !buildings.length}
              >
                <option value="">
                  {buildings.length
                    ? "Choose a building"
                    : "No buildings configured"}
                </option>
                {buildings.map((building) => (
                  <option key={building.id} value={building.id}>
                    {building.name}
                    {building.code ? ` (${building.code})` : ""}
                  </option>
                ))}
              </select>
              {!dataLoading && !buildings.length && (
                <small>
                  A facilities manager must add a building before requests can
                  be submitted.
                </small>
              )}
            </label>
            <label className="form-field">
              <span>Room or area</span>
              <select
                className="select"
                name="room"
                value={form.roomId}
                onChange={chooseRoom}
                disabled={!form.buildingId || !availableRooms.length}
              >
                <option value="">
                  {availableRooms.length
                    ? "Choose a room (optional)"
                    : "No rooms listed for this building"}
                </option>
                {availableRooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                    {room.floor ? ` · Floor ${room.floor}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field full">
              <span>
                Asset or equipment <small>(optional)</small>
              </span>
              <select
                className="select"
                name="asset"
                value={form.assetId}
                onChange={chooseAsset}
                disabled={!form.buildingId || !availableAssets.length}
              >
                <option value="">
                  {availableAssets.length
                    ? "No specific asset"
                    : "No assets listed for this location"}
                </option>
                {availableAssets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.name}
                    {asset.asset_code ? ` · ${asset.asset_code}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="form-field full">
              <span>Submitted as</span>
              <input
                className="input"
                value={
                  profileName && profile?.email
                    ? `${profileName} · ${profile.email}`
                    : profileName || profile?.email || ""
                }
                readOnly
              />
              <small>
                Contact details come from your FixFlow profile and are managed
                by an administrator.
              </small>
            </label>
          </div>
          <div className="photo-upload">
            <input
              id="issue-photo"
              type="file"
              accept="image/*"
              onChange={onPhoto}
              hidden
            />
            <label htmlFor="issue-photo" className="upload-drop">
              <span>
                <Camera size={18} />
              </span>
              <b>
                Add a photo <small>(optional)</small>
              </b>
              <small>Photos can help the team understand the issue.</small>
              <em>Choose image</em>
            </label>
            {photo && (
              <div className="photo-preview">
                <img src={photo.url} alt="Selected maintenance issue" />
                <span>{photo.name}</span>
                <button
                  type="button"
                  onClick={() => setPhoto(null)}
                  aria-label="Remove photo"
                >
                  <X size={14} />
                </button>
              </div>
            )}
            <small className="photo-policy-note">
              Photo upload is not enabled yet because storage access policies
              have not been configured. The selected image will not be sent.
            </small>
          </div>
          <section className="ai-action-box">
            <div className="ai-action-icon">
              <Sparkles size={17} />
            </div>
            <div>
              <b>Not sure what details matter?</b>
              <p>
                FixFlow can suggest a category, urgency, and useful follow-up
                questions.
              </p>
            </div>
            <Button variant="secondary" type="button" onClick={runAnalysis}>
              Suggest details
            </Button>
          </section>
          {analysis && (
            <AIAnalysisPanel
              result={analysis}
              value={form}
              onChange={setForm}
            />
          )}
          {duplicateStep && (
            <section className="similar-panel">
              <div className="similar-heading">
                <span>
                  <MapPin size={16} />
                </span>
                <div>
                  <b>Similar requests found</b>
                  <small>
                    These reports share a category or location. Check before
                    continuing.
                  </small>
                </div>
              </div>
              {similar.map((item) => (
                <div className="similar-item" key={item.id}>
                  <div>
                    <b>{item.title}</b>
                    <small>
                      {item.building}
                      {item.room ? ` · ${item.room}` : ""} · {item.id}
                    </small>
                  </div>
                  <StatusBadge status={item.status} />
                  <Link
                    className="inline-link"
                    to={`/requester/requests/${item.id}`}
                    target="_blank"
                  >
                    View
                  </Link>
                </div>
              ))}
              <div className="similar-actions">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDuplicateStep(false)}
                >
                  Review my details
                </Button>
                <Button size="sm" onClick={() => submit(true)}>
                  This is a different issue <ArrowRight size={13} />
                </Button>
              </div>
            </section>
          )}
          <div className="complaint-submit-row">
            <span>
              <CheckCircle2 size={14} />
              You can review your request before it’s assigned.
            </span>
            <Button
              type="submit"
              icon={FilePlus2}
              disabled={busy || (!dataLoading && !buildings.length)}
            >
              {busy ? "Submitting…" : "Submit request"}
            </Button>
          </div>
        </form>
        <aside className="complaint-aside">
          <div className="card panel aside-tip">
            <div className="tip-top">
              <span>
                <Sparkles size={15} />
              </span>
              SMART INTAKE
            </div>
            <h3>Better details lead to a smoother handoff.</h3>
            <p>
              Give a clear location and describe what changed. The intake
              assistant can suggest missing context, but you decide what to
              submit.
            </p>
            <div className="tip-check">
              <CheckCircle2 size={14} />
              Share when the issue started
            </div>
            <div className="tip-check">
              <CheckCircle2 size={14} />
              Include room or asset details
            </div>
            <div className="tip-check">
              <CheckCircle2 size={14} />
              Mention anything that seems unsafe
            </div>
            <div className="tip-note">
              Suggestions run in your browser using the details you enter.
              Nothing is sent to an AI service.
            </div>
          </div>
          <div className="card panel location-tip">
            <div className="location-tip-head">
              <MapPin size={16} />
              <b>Where should I report it?</b>
            </div>
            <p>
              Pick the closest building and room. If you’re unsure, use the
              nearest area and add a note above.
            </p>
            <Link className="inline-link" to="/requester/requests">
              View my requests <ArrowRight size={13} />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
